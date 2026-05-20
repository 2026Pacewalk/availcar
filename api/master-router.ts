import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import {
  masterBrands, masterModels, masterVariants, masterStates,
  masterCities, masterRto, masterFeatures, masterDropdowns,
} from "@db/schema";
import { eq, and, desc, asc, sql, like } from "drizzle-orm";

export const masterRouter = createRouter({
  // ─── Brands ───
  getBrands: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(masterBrands).where(eq(masterBrands.active, true)).orderBy(asc(masterBrands.sortOrder));
  }),
  createBrand: adminQuery.input(z.object({ name: z.string().min(1), logo: z.string().optional(), sortOrder: z.number().default(0) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterBrands).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateBrand: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), logo: z.string().optional(), active: z.boolean().optional(), sortOrder: z.number().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterBrands).set(data).where(eq(masterBrands.id, id));
    return { success: true };
  }),
  deleteBrand: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterBrands).where(eq(masterBrands.id, input.id));
    return { success: true };
  }),

  // ─── Models ───
  getModels: publicQuery.input(z.object({ brandId: z.number() }).optional()).query(async ({ input }) => {
    const db = getDb();
    if (input?.brandId) {
      return db.select().from(masterModels).where(and(eq(masterModels.brandId, input.brandId), eq(masterModels.active, true))).orderBy(asc(masterModels.name));
    }
    return db.select().from(masterModels).where(eq(masterModels.active, true)).orderBy(asc(masterModels.name));
  }),
  createModel: adminQuery.input(z.object({ brandId: z.number(), name: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterModels).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateModel: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterModels).set(data).where(eq(masterModels.id, id));
    return { success: true };
  }),
  deleteModel: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterModels).where(eq(masterModels.id, input.id));
    return { success: true };
  }),

  // ─── Variants ───
  getVariants: publicQuery.input(z.object({ modelId: z.number() }).optional()).query(async ({ input }) => {
    const db = getDb();
    if (input?.modelId) {
      return db.select().from(masterVariants).where(and(eq(masterVariants.modelId, input.modelId), eq(masterVariants.active, true))).orderBy(asc(masterVariants.name));
    }
    return db.select().from(masterVariants).where(eq(masterVariants.active, true)).orderBy(asc(masterVariants.name));
  }),
  createVariant: adminQuery.input(z.object({ modelId: z.number(), name: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterVariants).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateVariant: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterVariants).set(data).where(eq(masterVariants.id, id));
    return { success: true };
  }),
  deleteVariant: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterVariants).where(eq(masterVariants.id, input.id));
    return { success: true };
  }),

  // ─── States ───
  getStates: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(masterStates).where(eq(masterStates.active, true)).orderBy(asc(masterStates.name));
  }),
  createState: adminQuery.input(z.object({ name: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterStates).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateState: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterStates).set(data).where(eq(masterStates.id, id));
    return { success: true };
  }),
  deleteState: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterStates).where(eq(masterStates.id, input.id));
    return { success: true };
  }),

  // ─── Cities ───
  getCities: publicQuery.input(z.object({ stateId: z.number().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [eq(masterCities.active, true)];
    if (input?.stateId) filters.push(eq(masterCities.stateId, input.stateId));
    return db.select().from(masterCities).where(and(...filters)).orderBy(asc(masterCities.name));
  }),
  createCity: adminQuery.input(z.object({ stateId: z.number().optional(), name: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterCities).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateCity: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), stateId: z.number().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterCities).set(data).where(eq(masterCities.id, id));
    return { success: true };
  }),
  deleteCity: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterCities).where(eq(masterCities.id, input.id));
    return { success: true };
  }),

  // ─── RTO ───
  getRto: publicQuery.input(z.object({ cityId: z.number() }).optional()).query(async ({ input }) => {
    const db = getDb();
    if (input?.cityId) {
      return db.select().from(masterRto).where(and(eq(masterRto.cityId, input.cityId), eq(masterRto.active, true))).orderBy(asc(masterRto.name));
    }
    return db.select().from(masterRto).where(eq(masterRto.active, true)).orderBy(asc(masterRto.name));
  }),
  createRto: adminQuery.input(z.object({ cityId: z.number().optional(), code: z.string().min(1), name: z.string().min(1) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterRto).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateRto: adminQuery.input(z.object({ id: z.number(), code: z.string().optional(), name: z.string().optional(), cityId: z.number().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterRto).set(data).where(eq(masterRto.id, id));
    return { success: true };
  }),
  deleteRto: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterRto).where(eq(masterRto.id, input.id));
    return { success: true };
  }),

  // ─── Features ───
  getFeatures: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(masterFeatures).where(eq(masterFeatures.active, true)).orderBy(asc(masterFeatures.name));
  }),
  createFeature: adminQuery.input(z.object({ name: z.string().min(1), category: z.string().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterFeatures).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateFeature: adminQuery.input(z.object({ id: z.number(), name: z.string().optional(), category: z.string().optional(), active: z.boolean().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterFeatures).set(data).where(eq(masterFeatures.id, id));
    return { success: true };
  }),
  deleteFeature: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterFeatures).where(eq(masterFeatures.id, input.id));
    return { success: true };
  }),

  // ─── Dropdowns (fuel, transmission, body type, ownership, color, condition, insurance, status) ───
  getDropdowns: publicQuery.input(z.object({ category: z.string() }).optional()).query(async ({ input }) => {
    const db = getDb();
    if (input?.category) {
      return db.select().from(masterDropdowns).where(and(eq(masterDropdowns.category, input.category), eq(masterDropdowns.active, true))).orderBy(asc(masterDropdowns.sortOrder));
    }
    return db.select().from(masterDropdowns).where(eq(masterDropdowns.active, true)).orderBy(asc(masterDropdowns.category), asc(masterDropdowns.sortOrder));
  }),
  createDropdown: adminQuery.input(z.object({ category: z.string().min(1), value: z.string().min(1), label: z.string().min(1), sortOrder: z.number().default(0) })).mutation(async ({ input }) => {
    const db = getDb();
    const result = await db.insert(masterDropdowns).values(input);
    return { id: Number(result[0].insertId) };
  }),
  updateDropdown: adminQuery.input(z.object({ id: z.number(), category: z.string().optional(), value: z.string().optional(), label: z.string().optional(), active: z.boolean().optional(), sortOrder: z.number().optional() })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(masterDropdowns).set(data).where(eq(masterDropdowns.id, id));
    return { success: true };
  }),
  deleteDropdown: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(masterDropdowns).where(eq(masterDropdowns.id, input.id));
    return { success: true };
  }),

  // ─── All Master Data in one call ───
  getAll: publicQuery.query(async () => {
    const db = getDb();
    const [brands, states, features, dropdowns] = await Promise.all([
      db.select().from(masterBrands).where(eq(masterBrands.active, true)).orderBy(asc(masterBrands.sortOrder)),
      db.select().from(masterStates).where(eq(masterStates.active, true)).orderBy(asc(masterStates.name)),
      db.select().from(masterFeatures).where(eq(masterFeatures.active, true)).orderBy(asc(masterFeatures.name)),
      db.select().from(masterDropdowns).where(eq(masterDropdowns.active, true)).orderBy(asc(masterDropdowns.category), asc(masterDropdowns.sortOrder)),
    ]);
    return { brands, states, features, dropdowns };
  }),
});
