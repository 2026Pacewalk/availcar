import { z } from "zod";
import { createRouter, publicMutation, dealerQuery, dealerMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { leads, cars, dealers } from "@db/schema";
import { eq, desc, and, sql, like, or } from "drizzle-orm";

export const leadRouter = createRouter({
  create: publicMutation.input(z.object({
    name: z.string().min(2), mobile: z.string().regex(/^[0-9]{10}$/), city: z.string().optional(),
    carId: z.number().optional(), dealerId: z.number().optional(), sourcePage: z.string().optional(),
    sellerType: z.enum(["dealer","individual"]).default("dealer").optional(),
    sellerName: z.string().optional(), carTitle: z.string().optional(),
    leadType: z.enum(["contact","loan","sell","whatsapp","call"]).default("contact"),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(leads).values(input);
    return { id: Number(result[0].insertId), message: "Inquiry submitted successfully" };
  }),

  getByDealer: dealerQuery.input(z.object({ status: z.string().optional(), search: z.string().optional(), page: z.number().default(1), limit: z.number().default(20) }).optional()).query(async ({ ctx, input }) => {
    const db = getDb();
    const filters = [eq(leads.dealerId, ctx.dealer!.id)];
    if (input?.status) filters.push(eq(leads.status, input.status as any));
    if (input?.search) { const searchCond = or(like(leads.name, `%${input.search}%`), like(leads.mobile, `%${input.search}%`)); if (searchCond) filters.push(searchCond); }
    const where = and(...filters);
    const page = input?.page || 1, limit = input?.limit || 20;
    const items = await db.select({ id: leads.id, name: leads.name, mobile: leads.mobile, city: leads.city, carId: leads.carId, sourcePage: leads.sourcePage, leadType: leads.leadType, status: leads.status, remarks: leads.remarks, followUpDate: leads.followUpDate, assignedTo: leads.assignedTo, createdAt: leads.createdAt, carBrand: cars.brand, carModel: cars.model, carVariant: cars.variant }).from(leads).leftJoin(cars, eq(leads.carId, cars.id)).where(where).orderBy(desc(leads.createdAt)).limit(limit).offset((page - 1) * limit);
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(leads).where(where);
    return { items, total: countResult[0]?.count || 0 };
  }),

  updateStatus: dealerMutation.input(z.object({ id: z.number(), status: z.enum(["new","contacted","followup","interested","not_interested","closed","fake"]), remarks: z.string().optional(), followUpDate: z.string().optional() })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const { id, ...data } = input;
    const existing = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
    if (!existing.length || existing[0].dealerId !== ctx.dealer!.id) throw new Error("Not authorized");
    await db.update(leads).set(data).where(eq(leads.id, id));
    return { success: true };
  }),

  listAll: adminQuery.input(z.object({ status: z.string().optional(), dealerId: z.number().optional(), search: z.string().optional(), page: z.number().default(1), limit: z.number().default(20) }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [];
    if (input?.status) filters.push(eq(leads.status, input.status as any));
    if (input?.dealerId) filters.push(eq(leads.dealerId, input.dealerId));
    if (input?.search) { const searchCond = or(like(leads.name, `%${input.search}%`), like(leads.mobile, `%${input.search}%`)); if (searchCond) filters.push(searchCond); }
    const where = filters.length ? and(...filters) : undefined;
    const page = input?.page || 1, limit = input?.limit || 20;
    const items = await db.select({ id: leads.id, name: leads.name, mobile: leads.mobile, city: leads.city, carId: leads.carId, dealerId: leads.dealerId, sourcePage: leads.sourcePage, leadType: leads.leadType, status: leads.status, remarks: leads.remarks, createdAt: leads.createdAt, carBrand: cars.brand, carModel: cars.model, dealerName: dealers.dealerName }).from(leads).leftJoin(cars, eq(leads.carId, cars.id)).leftJoin(dealers, eq(leads.dealerId, dealers.id)).where(where).orderBy(desc(leads.createdAt)).limit(limit).offset((page - 1) * limit);
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(leads).where(where);
    return { items, total: countResult[0]?.count || 0 };
  }),

  getStats: adminQuery.query(async () => {
    const db = getDb();
    const [total, newLeads, contacted, closed] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(leads),
      db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.status, "new")),
      db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.status, "contacted")),
      db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.status, "closed")),
    ]);
    return { total: total[0]?.count || 0, new: newLeads[0]?.count || 0, contacted: contacted[0]?.count || 0, closed: closed[0]?.count || 0 };
  }),
});
