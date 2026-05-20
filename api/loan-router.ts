import { z } from "zod";
import { createRouter, publicMutation, dealerQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { loanInquiries, cars } from "@db/schema";
import { eq, desc, and, sql, like, or } from "drizzle-orm";

export const loanRouter = createRouter({
  create: publicMutation.input(z.object({
    name: z.string().min(2), mobile: z.string().regex(/^[0-9]{10}$/), city: z.string().optional(),
    loanAmount: z.number().optional(), carId: z.number().optional(), dealerId: z.number().optional(),
    employmentType: z.enum(["salaried","self_employed","business"]).optional(),
    monthlyIncome: z.number().optional(), message: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(loanInquiries).values({ ...input, loanAmount: input.loanAmount?.toString(), monthlyIncome: input.monthlyIncome?.toString() });
    return { id: Number(result[0].insertId), message: "Loan inquiry submitted successfully" };
  }),

  getByDealer: dealerQuery.input(z.object({ status: z.string().optional() }).optional()).query(async ({ ctx, input }) => {
    const db = getDb();
    const filters = [eq(loanInquiries.dealerId, ctx.dealer!.id)];
    if (input?.status) filters.push(eq(loanInquiries.status, input.status as any));
    return db.select({ id: loanInquiries.id, name: loanInquiries.name, mobile: loanInquiries.mobile, city: loanInquiries.city, loanAmount: loanInquiries.loanAmount, employmentType: loanInquiries.employmentType, monthlyIncome: loanInquiries.monthlyIncome, message: loanInquiries.message, status: loanInquiries.status, createdAt: loanInquiries.createdAt, carBrand: cars.brand, carModel: cars.model }).from(loanInquiries).leftJoin(cars, eq(loanInquiries.carId, cars.id)).where(and(...filters)).orderBy(desc(loanInquiries.createdAt));
  }),

  listAll: adminQuery.input(z.object({ status: z.string().optional(), search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [];
    if (input?.status) filters.push(eq(loanInquiries.status, input.status as any));
    if (input?.search) filters.push(or(like(loanInquiries.name, `%${input.search}%`), like(loanInquiries.mobile, `%${input.search}%`)));
    return db.select({ id: loanInquiries.id, name: loanInquiries.name, mobile: loanInquiries.mobile, city: loanInquiries.city, loanAmount: loanInquiries.loanAmount, monthlyIncome: loanInquiries.monthlyIncome, employmentType: loanInquiries.employmentType, status: loanInquiries.status, createdAt: loanInquiries.createdAt, carBrand: cars.brand, carModel: cars.model }).from(loanInquiries).leftJoin(cars, eq(loanInquiries.carId, cars.id)).where(filters.length ? and(...filters) : undefined).orderBy(desc(loanInquiries.createdAt));
  }),

  updateStatus: adminQuery.input(z.object({ id: z.number(), status: z.enum(["new","contacted","documents_pending","approved","rejected","disbursed"]) })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(loanInquiries).set({ status: input.status }).where(eq(loanInquiries.id, input.id));
    return { success: true };
  }),

  getStats: adminQuery.query(async () => {
    const db = getDb();
    const [total, newLoans, approved, rejected] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(loanInquiries),
      db.select({ count: sql<number>`count(*)` }).from(loanInquiries).where(eq(loanInquiries.status, "new")),
      db.select({ count: sql<number>`count(*)` }).from(loanInquiries).where(eq(loanInquiries.status, "approved")),
      db.select({ count: sql<number>`count(*)` }).from(loanInquiries).where(eq(loanInquiries.status, "rejected")),
    ]);
    return { total: total[0]?.count || 0, new: newLoans[0]?.count || 0, approved: approved[0]?.count || 0, rejected: rejected[0]?.count || 0 };
  }),
});
