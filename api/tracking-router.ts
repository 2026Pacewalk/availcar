import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { clickTracking } from "@db/schema";
import { eq, and, desc, sql, count } from "drizzle-orm";

export const trackingRouter = createRouter({
  track: publicQuery.input(z.object({
    carId: z.number().optional(),
    dealerId: z.number().optional(),
    clickType: z.enum(["contact", "whatsapp", "call", "loan", "share"]),
    sourcePage: z.string().optional(),
    mobile: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    await db.insert(clickTracking).values({
      carId: input.carId,
      dealerId: input.dealerId,
      clickType: input.clickType,
      sourcePage: input.sourcePage,
      mobile: input.mobile,
    });
    return { success: true };
  }),

  stats: adminQuery.query(async () => {
    const db = getDb();
    const clicks = await db.select({
      clickType: clickTracking.clickType,
      count: count(),
    }).from(clickTracking).groupBy(clickTracking.clickType);
    const total = clicks.reduce((sum, c) => sum + c.count, 0);
    return { clicks, total };
  }),

  list: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(clickTracking).orderBy(desc(clickTracking.createdAt)).limit(200);
  }),
});
