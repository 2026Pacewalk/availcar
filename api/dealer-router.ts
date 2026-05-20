import { z } from "zod";
import { createRouter, publicQuery, publicMutation, dealerQuery, dealerMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { dealers, cars, leads, loanInquiries, siteSettings } from "@db/schema";
import { eq, desc, and, sql, like, or } from "drizzle-orm";
import { hashPassword, verifyPassword, generateDealerToken } from "./dealer-auth";

// ─── Slug helpers ───
function slugify(text: string): string {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-");
}

export function generateDealerSlug(name: string, id: number): string {
  return `${slugify(name)}-${id}`;
}

export const dealerRouter = createRouter({
  register: publicMutation.input(z.object({
    dealerName: z.string().min(2), ownerName: z.string().min(2), mobile: z.string().regex(/^[0-9]{10}$/),
    email: z.string().email(), password: z.string().min(6), city: z.string().min(2), address: z.string().min(10), gst: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.select().from(dealers).where(eq(dealers.mobile, input.mobile)).limit(1);
    if (existing.length) throw new Error("Mobile already registered");
    const existingEmail = await db.select().from(dealers).where(eq(dealers.email, input.email)).limit(1);
    if (existingEmail.length) throw new Error("Email already registered");
    const hashedPassword = await hashPassword(input.password);
    const result = await db.insert(dealers).values({ ...input, password: hashedPassword, status: "pending" });
    const id = Number(result[0].insertId);
    // Generate slug
    const slug = generateDealerSlug(input.dealerName, id);
    await db.update(dealers).set({ slug }).where(eq(dealers.id, id));
    return { id, slug, message: "Registration successful. Pending admin approval." };
  }),

  login: publicMutation.input(z.object({ mobile: z.string().regex(/^[0-9]{10}$/), password: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const dealer = await db.select().from(dealers).where(eq(dealers.mobile, input.mobile)).limit(1);
    if (!dealer.length) throw new Error("Invalid credentials");
    if (dealer[0].status !== "approved") throw new Error(`Account ${dealer[0].status}. Contact support.`);
    const valid = await verifyPassword(input.password, dealer[0].password);
    if (!valid) throw new Error("Invalid credentials");
    const token = generateDealerToken(dealer[0].id);
    // Ensure slug exists
    if (!dealer[0].slug) {
      const slug = generateDealerSlug(dealer[0].dealerName, dealer[0].id);
      await db.update(dealers).set({ slug }).where(eq(dealers.id, dealer[0].id));
      dealer[0].slug = slug;
    }
    return { token, dealer: { id: dealer[0].id, dealerName: dealer[0].dealerName, ownerName: dealer[0].ownerName, mobile: dealer[0].mobile, email: dealer[0].email, city: dealer[0].city, status: dealer[0].status, verified: dealer[0].verified, plan: dealer[0].plan, logo: dealer[0].logo, slug: dealer[0].slug } };
  }),

  me: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const dealer = await db.select().from(dealers).where(eq(dealers.id, ctx.dealer!.id)).limit(1);
    if (!dealer.length) throw new Error("Dealer not found");
    return { id: dealer[0].id, dealerName: dealer[0].dealerName, ownerName: dealer[0].ownerName, mobile: dealer[0].mobile, email: dealer[0].email, city: dealer[0].city, state: dealer[0].state, address: dealer[0].address, pincode: dealer[0].pincode, googleMapsLink: dealer[0].googleMapsLink, latitude: dealer[0].latitude, longitude: dealer[0].longitude, slug: dealer[0].slug, whatsappNumber: dealer[0].whatsappNumber, workingHours: dealer[0].workingHours, about: dealer[0].about, gst: dealer[0].gst, logo: dealer[0].logo, coverImage: dealer[0].coverImage, photos: dealer[0].photos, status: dealer[0].status, verified: dealer[0].verified, plan: dealer[0].plan, createdAt: dealer[0].createdAt };
  }),

  updateProfile: dealerMutation.input(z.object({
    dealerName: z.string().min(2).optional(), ownerName: z.string().min(2).optional(), email: z.string().email().optional(), city: z.string().min(2).optional(), state: z.string().optional(), address: z.string().min(10).optional(), pincode: z.string().optional(), googleMapsLink: z.string().optional(), latitude: z.string().optional(), longitude: z.string().optional(), slug: z.string().optional(), whatsappNumber: z.string().optional(), workingHours: z.string().optional(), about: z.string().optional(), gst: z.string().optional(), logo: z.string().optional(), coverImage: z.string().optional(), photos: z.array(z.string()).optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const updateData: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) if (v !== undefined) updateData[k] = v;
    await db.update(dealers).set(updateData).where(eq(dealers.id, ctx.dealer!.id));
    return { success: true };
  }),

  getDashboardStats: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const did = ctx.dealer!.id;
    const [carStats, leadStats, loanStats] = await Promise.all([
      db.select({ total: sql<number>`count(*)`, available: sql<number>`sum(case when ${cars.status} = 'available' then 1 else 0 end)`, sold: sql<number>`sum(case when ${cars.status} = 'sold' then 1 else 0 end)`, reserved: sql<number>`sum(case when ${cars.status} = 'reserved' then 1 else 0 end)` }).from(cars).where(eq(cars.dealerId, did)),
      db.select({ total: sql<number>`count(*)` }).from(leads).where(eq(leads.dealerId, did)),
      db.select({ total: sql<number>`count(*)` }).from(loanInquiries).where(eq(loanInquiries.dealerId, did)),
    ]);
    return { cars: carStats[0] || { total: 0, available: 0, sold: 0, reserved: 0 }, leads: leadStats[0]?.total || 0, loans: loanStats[0]?.total || 0 };
  }),

  list: publicQuery.input(z.object({ city: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [eq(dealers.status, "approved")];
    if (input?.city) filters.push(eq(dealers.city, input.city));
    return db.select({ id: dealers.id, dealerName: dealers.dealerName, ownerName: dealers.ownerName, city: dealers.city, state: dealers.state, logo: dealers.logo, slug: dealers.slug, verified: dealers.verified, plan: dealers.plan, createdAt: dealers.createdAt }).from(dealers).where(and(...filters)).orderBy(desc(dealers.createdAt));
  }),

  // ─── Get dealer by ID (with slug fallback) ───
  getById: publicQuery.input(z.object({ id: z.number(), slug: z.string().optional() })).query(async ({ input }) => {
    const db = getDb();
    const dealer = await db.select().from(dealers).where(and(eq(dealers.id, input.id), eq(dealers.status, "approved"))).limit(1);
    if (!dealer.length) return null;

    // Ensure slug
    if (!dealer[0].slug) {
      const slug = generateDealerSlug(dealer[0].dealerName, dealer[0].id);
      await db.update(dealers).set({ slug }).where(eq(dealers.id, dealer[0].id));
      dealer[0].slug = slug;
    }

    const dealerCars = await db.select().from(cars).where(eq(cars.dealerId, input.id)).orderBy(desc(cars.createdAt));
    const availableCars = dealerCars.filter(c => c.status === "available");
    const soldCars = dealerCars.filter(c => c.status === "sold");
    const reservedCars = dealerCars.filter(c => c.status === "reserved");

    // Get nearby dealers
    const nearbyDealers = await db.select({
      id: dealers.id, dealerName: dealers.dealerName, city: dealers.city, logo: dealers.logo, slug: dealers.slug, verified: dealers.verified,
    }).from(dealers).where(and(
      eq(dealers.city, dealer[0].city),
      eq(dealers.status, "approved"),
      sql`${dealers.id} != ${input.id}`,
    )).limit(4);

    return { ...dealer[0], cars: availableCars, allCars: dealerCars, availableCount: availableCars.length, soldCount: soldCars.length, reservedCount: reservedCars.length, nearbyDealers };
  }),

  // ─── Get dealer by slug ───
  getBySlug: publicQuery.input(z.object({ slug: z.string() })).query(async ({ input }) => {
    const db = getDb();
    const dealer = await db.select().from(dealers).where(and(eq(dealers.slug, input.slug), eq(dealers.status, "approved"))).limit(1);
    if (!dealer.length) return null;

    const dealerCars = await db.select().from(cars).where(eq(cars.dealerId, dealer[0].id)).orderBy(desc(cars.createdAt));
    const availableCars = dealerCars.filter(c => c.status === "available");
    const soldCars = dealerCars.filter(c => c.status === "sold");
    const reservedCars = dealerCars.filter(c => c.status === "reserved");

    const nearbyDealers = await db.select({
      id: dealers.id, dealerName: dealers.dealerName, city: dealers.city, logo: dealers.logo, slug: dealers.slug, verified: dealers.verified,
    }).from(dealers).where(and(
      eq(dealers.city, dealer[0].city),
      eq(dealers.status, "approved"),
      sql`${dealers.id} != ${dealer[0].id}`,
    )).limit(4);

    return { ...dealer[0], cars: availableCars, allCars: dealerCars, availableCount: availableCars.length, soldCount: soldCars.length, reservedCount: reservedCars.length, nearbyDealers };
  }),

  getMyCars: dealerQuery.query(async ({ ctx }) => {
    const db = getDb();
    return db.select().from(cars).where(eq(cars.dealerId, ctx.dealer!.id)).orderBy(desc(cars.createdAt));
  }),

  getPending: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(dealers).where(eq(dealers.status, "pending")).orderBy(desc(dealers.createdAt));
  }),

  listAll: adminQuery.input(z.object({ status: z.string().optional(), search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [];
    if (input?.status) filters.push(eq(dealers.status, input.status as any));
    if (input?.search) filters.push(or(like(dealers.dealerName, `%${input.search}%`), like(dealers.mobile, `%${input.search}%`), like(dealers.email, `%${input.search}%`)));
    return db.select().from(dealers).where(filters.length ? and(...filters) : undefined).orderBy(desc(dealers.createdAt));
  }),

  updateStatus: adminQuery.input(z.object({ id: z.number(), status: z.enum(["pending","approved","rejected","suspended"]) })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(dealers).set({ status: input.status }).where(eq(dealers.id, input.id));
    return { success: true };
  }),
});
