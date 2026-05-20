import { z } from "zod";
import { createRouter, publicMutation, sellerQuery, sellerMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { individualSellers, cars, leads } from "@db/schema";
import { eq, desc, and, sql, like, or } from "drizzle-orm";
import { hashSellerPassword, verifySellerPassword, generateSellerToken } from "./seller-auth";

export const sellerRouter = createRouter({
  register: publicMutation.input(z.object({
    name: z.string().min(2), mobile: z.string().regex(/^[0-9]{10}$/), email: z.string().email().optional(),
    password: z.string().min(6), city: z.string().optional(), address: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.select().from(individualSellers).where(eq(individualSellers.mobile, input.mobile)).limit(1);
    if (existing.length) throw new Error("Mobile number already registered");
    const hashed = await hashSellerPassword(input.password);
    const result = await db.insert(individualSellers).values({ ...input, password: hashed, status: "pending" });
    return { id: Number(result[0].insertId), message: "Registration submitted. Admin will review your application." };
  }),

  login: publicMutation.input(z.object({ mobile: z.string(), password: z.string() })).mutation(async ({ input }) => {
    const db = getDb();
    const sellers = await db.select().from(individualSellers).where(eq(individualSellers.mobile, input.mobile)).limit(1);
    if (!sellers.length) throw new Error("Invalid mobile or password");
    const valid = await verifySellerPassword(input.password, sellers[0].password);
    if (!valid) throw new Error("Invalid mobile or password");
    if (sellers[0].status !== "approved") throw new Error(`Account status: ${sellers[0].status}. Please wait for admin approval.`);
    const token = generateSellerToken(sellers[0].id);
    return { token, seller: { id: sellers[0].id, name: sellers[0].name, mobile: sellers[0].mobile, city: sellers[0].city, status: sellers[0].status } };
  }),

  me: sellerQuery.query(async ({ ctx }) => {
    const db = getDb();
    const seller = await db.select().from(individualSellers).where(eq(individualSellers.id, ctx.seller!.id)).limit(1);
    if (!seller.length) throw new Error("Seller not found");
    const { password, ...rest } = seller[0];
    return rest;
  }),

  update: sellerMutation.input(z.object({
    name: z.string().optional(), email: z.string().email().optional(), city: z.string().optional(), address: z.string().optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    await db.update(individualSellers).set(input).where(eq(individualSellers.id, ctx.seller!.id));
    return { success: true };
  }),

  getCars: sellerQuery.input(z.object({ status: z.string().optional(), page: z.number().default(1), limit: z.number().default(20) }).optional()).query(async ({ ctx, input }) => {
    const db = getDb();
    const filters = [eq(cars.dealerId, ctx.seller!.id), eq(cars.sellerType, "individual")];
    if (input?.status) filters.push(eq(cars.status, input.status as any));
    const page = input?.page || 1, limit = input?.limit || 20;
    const items = await db.select().from(cars).where(and(...filters)).orderBy(desc(cars.createdAt)).limit(limit).offset((page - 1) * limit);
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(cars).where(and(...filters));
    return { items, total: countResult[0]?.count || 0 };
  }),

  getLeads: sellerQuery.input(z.object({ status: z.string().optional(), page: z.number().default(1), limit: z.number().default(20) }).optional()).query(async ({ ctx, input }) => {
    const db = getDb();
    const filters = [eq(leads.dealerId, ctx.seller!.id), eq(leads.sellerType, "individual")];
    if (input?.status) filters.push(eq(leads.status, input.status as any));
    const page = input?.page || 1, limit = input?.limit || 20;
    const items = await db.select({ id: leads.id, name: leads.name, mobile: leads.mobile, city: leads.city, carId: leads.carId, carTitle: leads.carTitle, sourcePage: leads.sourcePage, leadType: leads.leadType, status: leads.status, createdAt: leads.createdAt }).from(leads).where(and(...filters)).orderBy(desc(leads.createdAt)).limit(limit).offset((page - 1) * limit);
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(leads).where(and(...filters));
    return { items, total: countResult[0]?.count || 0 };
  }),

  listAll: adminQuery.input(z.object({ status: z.string().optional(), search: z.string().optional(), page: z.number().default(1), limit: z.number().default(20) }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [];
    if (input?.status) filters.push(eq(individualSellers.status, input.status as any));
    if (input?.search) { const searchCond = or(like(individualSellers.name, `%${input.search}%`), like(individualSellers.mobile, `%${input.search}%`)); if (searchCond) filters.push(searchCond); }
    const where = filters.length ? and(...filters) : undefined;
    const page = input?.page || 1, limit = input?.limit || 20;
    const items = await db.select({ id: individualSellers.id, name: individualSellers.name, mobile: individualSellers.mobile, email: individualSellers.email, city: individualSellers.city, status: individualSellers.status, verified: individualSellers.verified, createdAt: individualSellers.createdAt }).from(individualSellers).where(where).orderBy(desc(individualSellers.createdAt)).limit(limit).offset((page - 1) * limit);
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(individualSellers).where(where);
    return { items, total: countResult[0]?.count || 0 };
  }),

  updateStatus: adminQuery.input(z.object({ id: z.number(), status: z.enum(["pending", "approved", "rejected", "suspended"]) })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(individualSellers).set({ status: input.status }).where(eq(individualSellers.id, input.id));
    return { success: true };
  }),
});
