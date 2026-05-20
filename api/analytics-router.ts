import { z } from "zod";
import { createRouter, publicMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { cars, dealers, leads, loanInquiries, sellCarLeads, pageViews } from "@db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export const analyticsRouter = createRouter({
  trackPageView: publicMutation.input(z.object({ page: z.string(), referrer: z.string().optional(), userAgent: z.string().optional(), ip: z.string().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.insert(pageViews).values(input);
    return { success: true };
  }),

  getStats: adminQuery.query(async () => {
    const db = getDb();
    const [carStats, dealerStats, leadStats, loanStats, sellCarStats, viewStats] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(cars),
      db.select({ count: sql<number>`count(*)` }).from(dealers),
      db.select({ count: sql<number>`count(*)` }).from(leads),
      db.select({ count: sql<number>`count(*)` }).from(loanInquiries),
      db.select({ count: sql<number>`count(*)` }).from(sellCarLeads),
      db.select({ count: sql<number>`count(*)` }).from(pageViews),
    ]);
    const availableCars = await db.select({ count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "available"));
    const soldCars = await db.select({ count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "sold"));
    const pendingDealers = await db.select({ count: sql<number>`count(*)` }).from(dealers).where(eq(dealers.status, "pending"));
    return {
      totalCars: carStats[0]?.count || 0, availableCars: availableCars[0]?.count || 0, soldCars: soldCars[0]?.count || 0,
      totalDealers: dealerStats[0]?.count || 0, pendingDealers: pendingDealers[0]?.count || 0,
      totalLeads: leadStats[0]?.count || 0, totalLoans: loanStats[0]?.count || 0,
      totalSellCars: sellCarStats[0]?.count || 0, totalViews: viewStats[0]?.count || 0,
    };
  }),

  getCityWise: adminQuery.query(async () => {
    const db = getDb();
    return db.select({ city: leads.city, count: sql<number>`count(*)` }).from(leads).where(sql`${leads.city} IS NOT NULL`).groupBy(leads.city).orderBy(desc(sql`count(*)`)).limit(20);
  }),

  getDealerWise: adminQuery.query(async () => {
    const db = getDb();
    return db.select({ dealerId: leads.dealerId, dealerName: dealers.dealerName, count: sql<number>`count(*)` }).from(leads).leftJoin(dealers, eq(leads.dealerId, dealers.id)).groupBy(leads.dealerId).orderBy(desc(sql`count(*)`)).limit(20);
  }),

  getTimeSeries: adminQuery.input(z.object({ days: z.number().default(30) }).optional()).query(async ({ input }) => {
    const db = getDb();
    const days = input?.days || 30;
    const leadsByDay = await db.select({ date: sql<string>`date(${leads.createdAt})`, count: sql<number>`count(*)` }).from(leads).where(sql`${leads.createdAt} >= date_sub(now(), interval ${days} day)`).groupBy(sql`date(${leads.createdAt})`).orderBy(sql`date(${leads.createdAt})`);
    const viewsByDay = await db.select({ date: sql<string>`date(${pageViews.createdAt})`, count: sql<number>`count(*)` }).from(pageViews).where(sql`${pageViews.createdAt} >= date_sub(now(), interval ${days} day)`).groupBy(sql`date(${pageViews.createdAt})`).orderBy(sql`date(${pageViews.createdAt})`);
    return { leads: leadsByDay, views: viewsByDay };
  }),
});
