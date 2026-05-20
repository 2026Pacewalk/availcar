import { z } from "zod";
import { createRouter, publicQuery, dealerQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { coupons, subscriptions, dealers } from "@db/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

export const couponRouter = createRouter({
  // ─── Public: Validate coupon ───
  validate: publicQuery.input(z.object({
    code: z.string(), planId: z.number().optional(),
    billingCycle: z.enum(["monthly", "yearly"]).optional(),
    amount: z.number().optional(),
  })).query(async ({ input }) => {
    const db = getDb();
    const now = new Date();
    const coupon = await db.select().from(coupons)
      .where(and(
        eq(coupons.code, input.code.toUpperCase()),
        eq(coupons.active, true),
      )).limit(1);

    if (!coupon[0]) return { valid: false, message: "Invalid coupon code" };
    const c = coupon[0];

    // Check date range
    if (c.startDate && new Date(c.startDate) > now) return { valid: false, message: "Coupon not yet active" };
    if (c.endDate && new Date(c.endDate) < now) return { valid: false, message: "Coupon has expired" };

    // Check usage limit
    if (c.maxUses && c.currentUses && c.currentUses >= c.maxUses) return { valid: false, message: "Coupon usage limit reached" };

    // Check plan applicability
    if (input.planId && c.applicablePlans) {
      const planIds = c.applicablePlans as number[];
      if (planIds.length > 0 && !planIds.includes(input.planId)) {
        return { valid: false, message: "Coupon not valid for this plan" };
      }
    }

    // Check billing cycle
    if (input.billingCycle && c.applicableCycles) {
      const cycles = c.applicableCycles as string[];
      if (cycles.length > 0 && !cycles.includes(input.billingCycle)) {
        return { valid: false, message: `Coupon only valid for ${cycles.join(", ")} plans` };
      }
    }

    // Check minimum order
    if (input.amount && c.minOrderAmount && input.amount < c.minOrderAmount) {
      return { valid: false, message: `Minimum order amount ₹${c.minOrderAmount} required` };
    }

    // Calculate discount
    let discountAmount = 0;
    if (input.amount) {
      if (c.type === "percentage") {
        discountAmount = Math.floor((input.amount * c.value) / 100);
        if (c.maxDiscountAmount && discountAmount > c.maxDiscountAmount) {
          discountAmount = c.maxDiscountAmount;
        }
      } else {
        discountAmount = Math.min(c.value, input.amount);
      }
    }

    return {
      valid: true, type: c.type, value: c.value,
      discountAmount, code: c.code, description: c.description,
    };
  }),

  // ─── Dealer: Apply coupon at checkout ───
  applyCoupon: dealerQuery.input(z.object({
    code: z.string(), planId: z.number(), billingCycle: z.enum(["monthly", "yearly"]),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const now = new Date();
    const coupon = await db.select().from(coupons)
      .where(and(eq(coupons.code, input.code.toUpperCase()), eq(coupons.active, true))).limit(1);

    if (!coupon[0]) throw new Error("Invalid coupon code");
    const c = coupon[0];

    if (c.startDate && new Date(c.startDate) > now) throw new Error("Coupon not yet active");
    if (c.endDate && new Date(c.endDate) < now) throw new Error("Coupon has expired");
    if (c.maxUses && c.currentUses && c.currentUses >= c.maxUses) throw new Error("Usage limit reached");

    // Check first-time dealer
    if (c.targetType === "first_time") {
      const dealerId = ctx.dealer?.id || ctx.seller?.id;
      const prevSubs = await db.select().from(subscriptions).where(eq(subscriptions.dealerId, dealerId));
      if (prevSubs.length > 0) throw new Error("Coupon only valid for first-time subscribers");
    }

    return { code: c.code, type: c.type, value: c.value, description: c.description };
  }),

  // ─── Admin: CRUD ───
  list: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(coupons).orderBy(desc(coupons.createdAt));
  }),

  create: adminQuery.input(z.object({
    code: z.string().min(3), description: z.string().optional(),
    type: z.enum(["percentage", "fixed"]), value: z.number().min(1),
    minOrderAmount: z.number().default(0), maxDiscountAmount: z.number().optional(),
    applicablePlans: z.array(z.number()).optional(),
    applicableCycles: z.array(z.string()).optional(),
    targetType: z.enum(["all", "dealer", "individual", "first_time", "referral"]).default("all"),
    maxUses: z.number().optional(),
    startDate: z.string().optional(), endDate: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(coupons).values({
      code: input.code.toUpperCase(), description: input.description,
      type: input.type, value: input.value,
      minOrderAmount: input.minOrderAmount, maxDiscountAmount: input.maxDiscountAmount,
      applicablePlans: input.applicablePlans, applicableCycles: input.applicableCycles,
      targetType: input.targetType, maxUses: input.maxUses,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
    });
    return { id: Number(result[0].insertId) };
  }),

  update: adminQuery.input(z.object({
    id: z.number(), active: z.boolean().optional(),
    description: z.string().optional(), value: z.number().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(coupons).set(data).where(eq(coupons.id, id));
    return { success: true };
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(coupons).where(eq(coupons.id, input.id));
    return { success: true };
  }),
});

