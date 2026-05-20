import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { testimonials } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const testimonialRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(testimonials).where(eq(testimonials.active, true)).orderBy(desc(testimonials.createdAt));
  }),
  create: adminQuery.input(z.object({ name: z.string().min(2), avatar: z.string().optional(), rating: z.number().min(1).max(5).default(5), text: z.string().min(10) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(testimonials).values(input);
    return { id: Number(result[0].insertId) };
  }),
  update: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), avatar: z.string().optional(), rating: z.number().min(1).max(5).optional(), text: z.string().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(testimonials).set(data).where(eq(testimonials.id, id));
    return { success: true };
  }),
  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(testimonials).where(eq(testimonials.id, input.id));
    return { success: true };
  }),
});
