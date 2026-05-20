// v3-20260519 - cache-bust
import { z } from "zod";
import { createRouter, publicQuery, dealerMutation, adminQuery } from "./middleware";
import { getDb } from "./queries/connection.ts";
import { cars, dealers } from "@db/schema";
import { eq, and, desc, asc, sql, gte, lte, like, or, ne, inArray } from "drizzle-orm";

export const carRouter = createRouter({
  list: publicQuery
    .input(z.object({
      brand: z.string().optional(), model: z.string().optional(), city: z.string().optional(),
      minPrice: z.number().optional(), maxPrice: z.number().optional(),
      year: z.number().optional(), minYear: z.number().optional(), maxYear: z.number().optional(),
      fuelType: z.string().optional(), transmission: z.string().optional(), bodyType: z.string().optional(),
      status: z.string().optional(), dealerId: z.number().optional(),
      featured: z.boolean().optional(), search: z.string().optional(),
      sortBy: z.enum(["price_asc","price_desc","newest","oldest","km_asc","km_desc"]).optional(),
      page: z.number().default(1), limit: z.number().default(12),
    }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const filters = [eq(cars.status, "available")];
      let page = 1, limit = 12, sortBy: string | undefined;
      if (input) {
        page = input.page; limit = input.limit; sortBy = input.sortBy;
        if (input.brand) filters.push(eq(cars.brand, input.brand));
        if (input.model) filters.push(eq(cars.model, input.model));
        if (input.city) filters.push(like(cars.registrationCity, `%${input.city}%`));
        if (input.minPrice) filters.push(gte(cars.price, input.minPrice.toString()));
        if (input.maxPrice) filters.push(lte(cars.price, input.maxPrice.toString()));
        if (input.year) filters.push(eq(cars.year, input.year));
        if (input.minYear) filters.push(gte(cars.year, input.minYear));
        if (input.maxYear) filters.push(lte(cars.year, input.maxYear));
        if (input.fuelType) filters.push(eq(cars.fuelType, input.fuelType as any));
        if (input.transmission) filters.push(eq(cars.transmission, input.transmission as any));
        if (input.bodyType) filters.push(eq(cars.bodyType, input.bodyType as any));
        if (input.dealerId) filters.push(eq(cars.dealerId, input.dealerId));
        if (input.featured !== undefined) filters.push(eq(cars.featured, input.featured));
        if (input.search) { const searchCond = or(like(cars.brand, `%${input.search}%`), like(cars.model, `%${input.search}%`), like(cars.variant, `%${input.search}%`)); if (searchCond) filters.push(searchCond); }
        if (input.status) filters[0] = eq(cars.status, input.status as any);
      }
      const where = and(...filters);
      let orderBy = desc(cars.createdAt) as any;
      if (sortBy === "price_asc") orderBy = asc(cars.price);
      if (sortBy === "price_desc") orderBy = desc(cars.price);
      if (sortBy === "oldest") orderBy = asc(cars.createdAt);
      if (sortBy === "km_asc") orderBy = asc(cars.kmDriven);
      if (sortBy === "km_desc") orderBy = desc(cars.kmDriven);
      const offset = (page - 1) * limit;
      const items = await db.select({
        id: cars.id, dealerId: cars.dealerId, sellerType: cars.sellerType, brand: cars.brand, model: cars.model, variant: cars.variant,
        year: cars.year, price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType,
        transmission: cars.transmission, ownership: cars.ownership, registrationCity: cars.registrationCity,
        mileage: cars.mileage, engine: cars.engine, color: cars.color, condition: cars.condition,
        features: cars.features, description: cars.description, images: cars.images, status: cars.status,
        featured: cars.featured, bodyType: cars.bodyType, createdAt: cars.createdAt,
        dealerName: dealers.dealerName, dealerCity: dealers.city,
      }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(where).orderBy(orderBy).limit(limit).offset(offset);
      const countResult = await db.select({ count: sql<number>`count(*)` }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(where);
      const total = countResult[0]?.count || 0;
      return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }),

  getById: publicQuery.input(z.union([
    z.number(),
    z.string(),
    z.object({ id: z.union([z.number(), z.string()]) }),
  ])).query(async ({ input }) => {
    let carId: number;
    if (typeof input === "number") carId = input;
    else if (typeof input === "string") carId = Number(input);
    else carId = typeof input.id === "string" ? Number(input.id) : input.id;
    const db = getDb();
    const result = await db.select({
      id: cars.id, dealerId: cars.dealerId, sellerType: cars.sellerType, brand: cars.brand, model: cars.model, variant: cars.variant,
      year: cars.year, price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType,
      transmission: cars.transmission, ownership: cars.ownership, registrationCity: cars.registrationCity,
      rto: cars.rto, insuranceValidity: cars.insuranceValidity, mileage: cars.mileage, engine: cars.engine,
      color: cars.color, condition: cars.condition, features: cars.features, description: cars.description,
      images: cars.images, status: cars.status, featured: cars.featured, bodyType: cars.bodyType,
      createdAt: cars.createdAt, dealerName: dealers.dealerName, dealerCity: dealers.city,
      dealerLogo: dealers.logo, dealerMobile: dealers.mobile, dealerAddress: dealers.address, dealerVerified: dealers.verified,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(eq(cars.id, carId)).limit(1);
    return result[0] || null;
  }),

  getBrands: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.selectDistinct({ brand: cars.brand }).from(cars).where(eq(cars.status, "available"));
    return result.map((r: { brand: string }) => r.brand).sort();
  }),

  getModels: publicQuery.input(z.object({ brand: z.string() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const filters = [eq(cars.status, "available")];
    if (input?.brand) filters.push(eq(cars.brand, input.brand));
    const result = await db.selectDistinct({ model: cars.model }).from(cars).where(and(...filters));
    return result.map((r: { model: string }) => r.model).sort();
  }),

  getCities: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.selectDistinct({ city: cars.registrationCity }).from(cars).where(sql`${cars.registrationCity} IS NOT NULL`);
    return result.map((r: { city: string | null }) => r.city).filter(Boolean).sort();
  }),

  getBodyTypes: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select({ bodyType: cars.bodyType, count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "available")).groupBy(cars.bodyType);
    return result;
  }),

  getFuelTypes: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select({ fuelType: cars.fuelType, count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "available")).groupBy(cars.fuelType);
    return result;
  }),

  getFeatured: publicQuery.query(async () => {
    const db = getDb();
    return db.select({
      id: cars.id, dealerId: cars.dealerId, brand: cars.brand, model: cars.model, variant: cars.variant,
      year: cars.year, price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType,
      transmission: cars.transmission, ownership: cars.ownership, registrationCity: cars.registrationCity,
      images: cars.images, status: cars.status, featured: cars.featured, bodyType: cars.bodyType, createdAt: cars.createdAt,
      dealerName: dealers.dealerName,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(and(eq(cars.featured, true), eq(cars.status, "available"))).orderBy(desc(cars.createdAt)).limit(8);
  }),

  getRecent: publicQuery.input(z.object({ limit: z.number().default(6) }).optional()).query(async ({ input }) => {
    const db = getDb();
    return db.select({
      id: cars.id, dealerId: cars.dealerId, brand: cars.brand, model: cars.model, variant: cars.variant,
      year: cars.year, price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType,
      transmission: cars.transmission, ownership: cars.ownership, registrationCity: cars.registrationCity,
      images: cars.images, status: cars.status, bodyType: cars.bodyType, createdAt: cars.createdAt, dealerName: dealers.dealerName,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(eq(cars.status, "available")).orderBy(desc(cars.createdAt)).limit(input?.limit || 6);
  }),

  getSimilar: publicQuery.input(z.object({ brand: z.string(), model: z.string(), excludeId: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.select({
      id: cars.id, sellerType: cars.sellerType, brand: cars.brand, model: cars.model, variant: cars.variant, year: cars.year,
      price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType, transmission: cars.transmission,
      ownership: cars.ownership, registrationCity: cars.registrationCity, images: cars.images, dealerName: dealers.dealerName,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(and(eq(cars.brand, input.brand), eq(cars.status, "available"), ne(cars.id, input.excludeId))).orderBy(desc(cars.createdAt)).limit(4);
  }),

  getStats: publicQuery.query(async () => {
    const db = getDb();
    const [avail, sold, reserved] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "available")),
      db.select({ count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "sold")),
      db.select({ count: sql<number>`count(*)` }).from(cars).where(eq(cars.status, "reserved")),
    ]);
    return { available: avail[0]?.count || 0, sold: sold[0]?.count || 0, reserved: reserved[0]?.count || 0, total: (avail[0]?.count || 0) + (sold[0]?.count || 0) + (reserved[0]?.count || 0) };
  }),

  create: dealerMutation.input(z.object({
    brand: z.string().min(1), model: z.string().min(1), variant: z.string().min(1),
    year: z.number().min(1990).max(2026), price: z.number().min(0), kmDriven: z.number().min(0),
    fuelType: z.enum(["petrol","diesel","cng","electric","hybrid"]), transmission: z.enum(["manual","automatic"]),
    ownership: z.number().min(1).max(5), registrationCity: z.string().optional(), rto: z.string().optional(),
    insuranceValidity: z.string().optional(), mileage: z.string().optional(), engine: z.string().optional(),
    color: z.string().optional(), condition: z.enum(["excellent","good","fair","poor"]).optional(),
    features: z.array(z.string()).optional(), description: z.string().optional(),
    images: z.array(z.string()).min(1), bodyType: z.enum(["hatchback","sedan","suv","muv","coupe","convertible","pickup","wagon"]).optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const result = await db.insert(cars).values({ ...input, dealerId: ctx.dealer!.id, price: input.price.toString() });
    return { id: Number(result[0].insertId) };
  }),

  update: dealerMutation.input(z.object({
    id: z.number(), brand: z.string().optional(), model: z.string().optional(), variant: z.string().optional(),
    year: z.number().optional(), price: z.number().optional(), kmDriven: z.number().optional(),
    fuelType: z.enum(["petrol","diesel","cng","electric","hybrid"]).optional(),
    transmission: z.enum(["manual","automatic"]).optional(), ownership: z.number().optional(),
    registrationCity: z.string().optional(), rto: z.string().optional(), insuranceValidity: z.string().optional(),
    mileage: z.string().optional(), engine: z.string().optional(), color: z.string().optional(),
    condition: z.enum(["excellent","good","fair","poor"]).optional(), features: z.array(z.string()).optional(),
    description: z.string().optional(), images: z.array(z.string()).optional(),
    bodyType: z.enum(["hatchback","sedan","suv","muv","coupe","convertible","pickup","wagon"]).optional(),
  })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const { id, ...data } = input;
    const existing = await db.select().from(cars).where(eq(cars.id, id)).limit(1);
    if (!existing.length) throw new Error("Car not found");
    if (existing[0].dealerId !== ctx.dealer!.id) throw new Error("Not authorized");
    const updateData: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data)) if (v !== undefined) updateData[k] = v;
    if (data.price !== undefined) updateData.price = data.price.toString();
    await db.update(cars).set(updateData).where(eq(cars.id, id));
    return { success: true };
  }),

  delete: dealerMutation.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const existing = await db.select().from(cars).where(eq(cars.id, input.id)).limit(1);
    if (!existing.length) throw new Error("Car not found");
    if (existing[0].dealerId !== ctx.dealer!.id) throw new Error("Not authorized");
    await db.delete(cars).where(eq(cars.id, input.id));
    return { success: true };
  }),

  updateStatus: dealerMutation.input(z.object({ id: z.number(), status: z.enum(["available","sold","reserved"]) })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    const existing = await db.select().from(cars).where(eq(cars.id, input.id)).limit(1);
    if (!existing.length || existing[0].dealerId !== ctx.dealer!.id) throw new Error("Not authorized");
    await db.update(cars).set({ status: input.status }).where(eq(cars.id, input.id));
    return { success: true };
  }),

  toggleFeatured: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.select().from(cars).where(eq(cars.id, input.id)).limit(1);
    if (!existing.length) throw new Error("Car not found");
    await db.update(cars).set({ featured: !existing[0].featured }).where(eq(cars.id, input.id));
    return { success: true, featured: !existing[0].featured };
  }),

  getByIds: publicQuery.input(z.object({ ids: z.array(z.number()) })).query(async ({ input }) => {
    const db = getDb();
    if (input.ids.length === 0) return [];
    return db.select({
      id: cars.id, brand: cars.brand, model: cars.model, variant: cars.variant, year: cars.year,
      price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType, transmission: cars.transmission,
      ownership: cars.ownership, registrationCity: cars.registrationCity, images: cars.images, status: cars.status,
      featured: cars.featured, bodyType: cars.bodyType, dealerName: dealers.dealerName,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(and(inArray(cars.id, input.ids), eq(cars.status, "available")));
  }),

  toggleWishlist: publicQuery.input(z.object({ carId: z.number(), sessionId: z.string() })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.select().from(schema.wishlist).where(and(eq(schema.wishlist.carId, input.carId), eq(schema.wishlist.sessionId, input.sessionId)));
    if (existing.length) {
      await db.delete(schema.wishlist).where(eq(schema.wishlist.id, existing[0].id));
      return { saved: false };
    }
    await db.insert(schema.wishlist).values({ carId: input.carId, sessionId: input.sessionId });
    return { saved: true };
  }),

  getWishlist: publicQuery.input(z.object({ sessionId: z.string() })).query(async ({ input }) => {
    const db = getDb();
    const wishlistItems = await db.select({ carId: schema.wishlist.carId }).from(schema.wishlist).where(eq(schema.wishlist.sessionId, input.sessionId));
    if (!wishlistItems.length) return [];
    return db.select({
      id: cars.id, brand: cars.brand, model: cars.model, variant: cars.variant, year: cars.year,
      price: cars.price, kmDriven: cars.kmDriven, fuelType: cars.fuelType, transmission: cars.transmission,
      ownership: cars.ownership, registrationCity: cars.registrationCity, images: cars.images, status: cars.status,
      featured: cars.featured, bodyType: cars.bodyType, dealerName: dealers.dealerName,
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(and(inArray(cars.id, wishlistItems.map(w => w.carId)), eq(cars.status, "available")));
  }),
});
