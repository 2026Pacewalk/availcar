import { z } from "zod";
import { createRouter, publicMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { sellCarLeads } from "@db/schema";
import { eq, desc, and, sql, like, or } from "drizzle-orm";

export const sellCarRouter = createRouter({
  create: publicMutation.input(z.object({
    name: z.string().min(2), mobile: z.string().regex(/^[0-9]{10}$/), city: z.string().optional(),
    brand: z.string().optional(), model: z.string().optional(), year: z.number().optional(),
    kmDriven: z.number().optional(), expectedPrice: z.number().optional(), message: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(sellCarLeads).values({ ...input, expectedPrice: input.expectedPrice?.toString() });
    return { id: Number(result[0].insertId), message: "Request submitted successfully" };
  }),

  list: adminQuery.input(z.object({ status: z.string().optional(), search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [];
    if (input?.status) filters.push(eq(sellCarLeads.status, input.status as any));
    if (input?.search) filters.push(or(like(sellCarLeads.name, `%${input.search}%`), like(sellCarLeads.mobile, `%${input.search}%`)));
    return db.select().from(sellCarLeads).where(filters.length ? and(...filters) : undefined).orderBy(desc(sellCarLeads.createdAt));
  }),

  updateStatus: adminQuery.input(z.object({ id: z.number(), status: z.enum(["new","contacted","inspection_scheduled","sold","rejected"]) })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(sellCarLeads).set({ status: input.status }).where(eq(sellCarLeads.id, input.id));
    return { success: true };
  }),

  getStats: adminQuery.query(async () => {
    const db = getDb();
    const result = await db.select({ count: sql<number>`count(*)` }).from(sellCarLeads);
    return { total: result[0]?.count || 0 };
  }),
});
