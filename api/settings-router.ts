import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { siteSettings } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const settingsRouter = createRouter({
  get: publicQuery.input(z.object({ key: z.string() })).query(async ({ input }) => {
    const db = getDb();
    const result = await db.select().from(siteSettings).where(eq(siteSettings.key, input.key)).limit(1);
    return result[0]?.value ?? null;
  }),

  getContactVisibility: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select().from(siteSettings).where(eq(siteSettings.key, "contact_visibility")).limit(1);
    return result[0]?.value ?? "after_lead"; // default: show after lead form
  }),

  set: adminQuery.input(z.object({ key: z.string(), value: z.string() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.insert(siteSettings).values({ key: input.key, value: input.value })
      .onDuplicateKeyUpdate({ set: { value: input.value } });
    return { success: true };
  }),

  getAll: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(siteSettings).orderBy(siteSettings.key);
  }),
});
