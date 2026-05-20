import { z } from "zod";
import { createRouter, publicQuery, dealerQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { plans, subscriptions, transactions, invoices, coupons, featuredBoosts, wallets, walletTransactions } from "@db/schema";
import { eq, and, desc, gte, lte, sql, count, sum } from "drizzle-orm";

export const billingRouter = createRouter({
  // ─── Plans ───
  getPlans: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(plans).where(eq(plans.active, true)).orderBy(plans.sortOrder);
  }),

  getPlanBySlug: publicQuery.input(z.object({ slug: z.string() })).query(async ({ input }) => {
    const db = getDb();
    const result = await db.select().from(plans).where(and(eq(plans.slug, input.slug), eq(plans.active, true))).limit(1);
    return result[0] || null;
  }),

  // ─── Subscriptions ───
  getMySubscription: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) return null;
    const result = await db.select({
      id: subscriptions.id, planId: subscriptions.planId, billingCycle: subscriptions.billingCycle,
      amount: subscriptions.amount, discountAmount: subscriptions.discountAmount, couponCode: subscriptions.couponCode,
      status: subscriptions.status, startDate: subscriptions.startDate, endDate: subscriptions.endDate,
      graceEndDate: subscriptions.graceEndDate, autoRenew: subscriptions.autoRenew, createdAt: subscriptions.createdAt,
      planName: plans.name, planSlug: plans.slug, maxListings: plans.maxListings, maxImages: plans.maxImages,
    }).from(subscriptions)
      .leftJoin(plans, eq(subscriptions.planId, plans.id))
      .where(and(eq(subscriptions.dealerId, dealerId), eq(subscriptions.status, "active")))
      .orderBy(desc(subscriptions.createdAt)).limit(1);
    return result[0] || null;
  }),

  createSubscription: dealerQuery.input(z.object({
    planId: z.number(), billingCycle: z.enum(["monthly", "yearly"]),
    couponCode: z.string().optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) throw new Error("Not authenticated");

    const plan = await db.select().from(plans).where(eq(plans.id, input.planId)).limit(1);
    if (!plan[0]) throw new Error("Plan not found");

    let amount = input.billingCycle === "yearly" ? plan[0].yearlyPrice : plan[0].monthlyPrice;
    let discountAmount = 0;

    // Apply coupon
    if (input.couponCode) {
      const coupon = await db.select().from(coupons).where(eq(coupons.code, input.couponCode.toUpperCase())).limit(1);
      if (coupon[0] && coupon[0].active) {
        if (coupon[0].type === "percentage") {
          discountAmount = Math.floor((amount * coupon[0].value) / 100);
          if (coupon[0].maxDiscountAmount && discountAmount > coupon[0].maxDiscountAmount) {
            discountAmount = coupon[0].maxDiscountAmount;
          }
        } else {
          discountAmount = coupon[0].value;
        }
        amount = Math.max(0, amount - discountAmount);
        await db.update(coupons).set({ currentUses: sql`${coupons.currentUses} + 1` }).where(eq(coupons.id, coupon[0].id));
      }
    }

    const now = new Date();
    const endDate = input.billingCycle === "yearly"
      ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
      : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const graceEndDate = new Date(endDate);
    graceEndDate.setDate(graceEndDate.getDate() + 7);

    // Cancel previous active subscription
    await db.update(subscriptions).set({ status: "cancelled" }).where(and(
      eq(subscriptions.dealerId, dealerId), eq(subscriptions.status, "active")
    ));

    const result = await db.insert(subscriptions).values({
      dealerId, planId: input.planId, billingCycle: input.billingCycle,
      amount, discountAmount, couponCode: input.couponCode?.toUpperCase(),
      status: "active", startDate: now, endDate, graceEndDate, autoRenew: true,
    });

    // Update dealer plan
    const { dealers } = await import("@db/schema");
    await db.update(dealers).set({ plan: plan[0].slug }).where(eq(dealers.id, dealerId));

    return { subscriptionId: Number(result[0].insertId), amount, discountAmount };
  }),

  cancelSubscription: dealerQuery.mutation(async ({ ctx }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) throw new Error("Not authenticated");
    await db.update(subscriptions).set({ status: "cancelled", autoRenew: false }).where(
      and(eq(subscriptions.dealerId, dealerId), eq(subscriptions.status, "active"))
    );
    return { success: true };
  }),

  // ─── Admin: Get all subscriptions ───
  getAllSubscriptions: adminQuery.query(async () => {
    const db = getDb();
    return db.select({
      id: subscriptions.id, dealerId: subscriptions.dealerId, planId: subscriptions.planId,
      billingCycle: subscriptions.billingCycle, amount: subscriptions.amount,
      discountAmount: subscriptions.discountAmount, status: subscriptions.status,
      startDate: subscriptions.startDate, endDate: subscriptions.endDate,
      autoRenew: subscriptions.autoRenew, createdAt: subscriptions.createdAt,
      planName: plans.name, dealerName: sql`(SELECT dealer_name FROM dealers WHERE id = ${subscriptions.dealerId})`,
    }).from(subscriptions).leftJoin(plans, eq(subscriptions.planId, plans.id))
      .orderBy(desc(subscriptions.createdAt));
  }),

  // ─── Transactions ───
  getMyTransactions: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) return [];
    return db.select().from(transactions).where(eq(transactions.dealerId, dealerId)).orderBy(desc(transactions.createdAt));
  }),

  createTransaction: dealerQuery.input(z.object({
    type: z.enum(["subscription", "featured_boost", "verification", "wallet_topup", "addon", "refund"]),
    amount: z.number(), description: z.string().optional(),
    subscriptionId: z.number().optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) throw new Error("Not authenticated");
    const gstAmount = Math.round(input.amount * 0.18);
    const result = await db.insert(transactions).values({
      dealerId, type: input.type, amount: input.amount,
      gstAmount, totalAmount: input.amount + gstAmount,
      description: input.description, subscriptionId: input.subscriptionId,
      status: "pending",
    });
    return { transactionId: Number(result[0].insertId) };
  }),

  updateTransactionStatus: adminQuery.input(z.object({
    id: z.number(), status: z.enum(["pending", "success", "failed", "refunded"]),
    razorpayPaymentId: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(transactions).set({
      status: input.status, razorpayPaymentId: input.razorpayPaymentId,
    }).where(eq(transactions.id, input.id));
    return { success: true };
  }),

  // ─── Admin: Revenue analytics ───
  getRevenueStats: adminQuery.query(async () => {
    const db = getDb();
    const [totalRevenue, totalSubscriptions, activeSubs, expiredSubs] = await Promise.all([
      db.select({ total: sum(transactions.totalAmount) }).from(transactions).where(eq(transactions.status, "success")),
      db.select({ count: count() }).from(subscriptions),
      db.select({ count: count() }).from(subscriptions).where(eq(subscriptions.status, "active")),
      db.select({ count: count() }).from(subscriptions).where(eq(subscriptions.status, "expired")),
    ]);
    return {
      totalRevenue: Number(totalRevenue[0]?.total) || 0,
      totalSubscriptions: totalSubscriptions[0]?.count || 0,
      activeSubscriptions: activeSubs[0]?.count || 0,
      expiredSubscriptions: expiredSubs[0]?.count || 0,
    };
  }),

  // ─── Featured Boosts ───
  createFeaturedBoost: dealerQuery.input(z.object({
    carId: z.number(), durationDays: z.number(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) throw new Error("Not authenticated");

    const pricing: Record<number, number> = { 3: 99, 7: 199, 15: 399, 30: 699 };
    const amount = pricing[input.durationDays] || 199;

    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + input.durationDays);

    const result = await db.insert(featuredBoosts).values({
      carId: input.carId, dealerId, durationDays: input.durationDays,
      amount, startDate: now, endDate, status: "active",
    });

    // Also update car featured flag
    const { cars } = await import("@db/schema");
    await db.update(cars).set({ featured: true }).where(eq(cars.id, input.carId));

    return { boostId: Number(result[0].insertId), amount };
  }),

  // ─── Wallet ───
  getWallet: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) return null;
    const result = await db.select().from(wallets).where(eq(wallets.dealerId, dealerId)).limit(1);
    return result[0] || { balance: 0 };
  }),

  topupWallet: dealerQuery.input(z.object({ amount: z.number().min(1) })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) throw new Error("Not authenticated");

    let wallet = await db.select().from(wallets).where(eq(wallets.dealerId, dealerId)).limit(1);
    if (!wallet[0]) {
      const result = await db.insert(wallets).values({ dealerId, balance: input.amount });
      wallet = [{ id: Number(result[0].insertId), dealerId, balance: input.amount }];
    } else {
      await db.update(wallets).set({ balance: sql`${wallets.balance} + ${input.amount}` }).where(eq(wallets.id, wallet[0].id));
    }

    await db.insert(walletTransactions).values({
      walletId: wallet[0].id, type: "credit", amount: input.amount,
      description: `Wallet top-up of ₹${input.amount}`,
    });

    return { success: true, balance: (wallet[0].balance || 0) + input.amount };
  }),

  getWalletTransactions: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const dealerId = ctx.dealer?.id || ctx.seller?.id;
    if (!dealerId) return [];
    const wallet = await db.select().from(wallets).where(eq(wallets.dealerId, dealerId)).limit(1);
    if (!wallet[0]) return [];
    return db.select().from(walletTransactions).where(eq(walletTransactions.walletId, wallet[0].id)).orderBy(desc(walletTransactions.createdAt));
  }),

  // ─── Admin: Plan CRUD ───
  createPlan: adminQuery.input(z.object({
    name: z.string(), slug: z.string(), description: z.string().optional(),
    monthlyPrice: z.number(), yearlyPrice: z.number(),
    maxListings: z.number(), maxImages: z.number(), maxVideos: z.number().default(0),
    features: z.array(z.string()).optional(),
    badgeText: z.string().optional(), badgeColor: z.string().optional(),
    sortOrder: z.number().default(0),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(plans).values(input);
    return { id: Number(result[0].insertId) };
  }),

  updatePlan: adminQuery.input(z.object({
    id: z.number(), name: z.string().optional(), monthlyPrice: z.number().optional(),
    yearlyPrice: z.number().optional(), maxListings: z.number().optional(),
    maxImages: z.number().optional(), active: z.boolean().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(plans).set(data).where(eq(plans.id, id));
    return { success: true };
  }),
});
