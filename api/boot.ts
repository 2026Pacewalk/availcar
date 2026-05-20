// DEPLOY_VERSION: 2026-05-20-v19-final
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";

const app = new Hono<{ Bindings: HttpBindings }>();

// SEO slug redirect: /buy-used-car-details/:slug -> redirect to /car/:id
app.get("/buy-used-car-details/:slug", (c) => {
  const slug = c.req.param("slug");
  const match = slug?.match(/_(\d+)$/);
  if (match) {
    const carId = match[1];
    return c.redirect(`/car/${carId}`, 301);
  }
  return c.redirect("/cars", 302);
});

// Serve static files FIRST (before API routes)
// Serve static files (always in production, fallback for dev)
if (env.isProduction || true) {
  const { setupStaticFileServing } = await import("./lib/vite");
  setupStaticFileServing(app);
}

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.get("/_files", async (c) => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const listDir = (dir: string) => { try { return fs.readdirSync(dir); } catch { return []; } };
  const readFile = (f: string) => { try { return fs.readFileSync(f, "utf-8").substring(0, 500); } catch { return "ERROR"; } };
  const distPath = fs.existsSync(path.join(process.cwd(), "dist/v2")) ? "dist/v2" : fs.existsSync(path.join(process.cwd(), "dist/webapp")) ? "dist/webapp" : fs.existsSync(path.join(process.cwd(), "dist/static")) ? "dist/static" : "dist/frontend";
  return c.json({
    cwd: process.cwd(),
    distPath,
    hasDistV2: fs.existsSync(path.join(process.cwd(), "dist/v2")),
    hasDistWebapp: fs.existsSync(path.join(process.cwd(), "dist/webapp")),
    hasDistStatic: fs.existsSync(path.join(process.cwd(), "dist/static")),
    hasDistFrontend: fs.existsSync(path.join(process.cwd(), "dist/frontend")),
    distFiles: listDir(path.join(process.cwd(), distPath)),
    assetFiles: listDir(path.join(process.cwd(), distPath + "/assets")),
    indexHtmlSnippet: readFile(path.join(process.cwd(), distPath + "/index.html")),
  });
});

app.get("/api/healthcheck", (c) => c.json({ status: "ok" }));

// Direct car lookup (used by CarDetail to bypass tRPC batch issues)
app.get("/api/car-dbg/:id", async (c) => {
  try {
    const id = Number(c.req.param("id"));
    const { getDb } = await import("./queries/connection.ts");
    const { cars, dealers } = await import("@db/schema");
    const { eq } = await import("drizzle-orm");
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
    }).from(cars).leftJoin(dealers, eq(cars.dealerId, dealers.id)).where(eq(cars.id, id)).limit(1);
    return c.json({ found: !!result[0], car: result[0] || null });
  } catch (err: any) {
    return c.json({ error: err?.message || String(err) }, 500);
  }
});

// Seed master data
app.get("/api/seed-master", async (c) => {
  try {
    const { seedMasterData } = await import("./seed-master");
    const result = await seedMasterData();
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err?.message || String(err) }, 500);
  }
});

// Seed plans and coupons
app.get("/api/seed-billing", async (c) => {
  try {
    const { seedPlansAndCoupons } = await import("./seed-plans");
    const result = await seedPlansAndCoupons();
    return c.json({ success: true, ...result });
  } catch (err: any) {
    return c.json({ error: err?.message || String(err) }, 500);
  }
});

// Version endpoint for cache debugging
app.get("/api/version", (c) => {
  try {
    const fs = require("node:fs");
    const path = require("node:path");
    const gitDir = path.join(process.cwd(), ".git");
    let commitHash = "unknown";
    if (fs.existsSync(gitDir)) {
      const headRef = fs.readFileSync(path.join(gitDir, "HEAD"), "utf-8").trim();
      if (headRef.startsWith("ref: ")) {
        const refPath = path.join(gitDir, headRef.substring(5));
        if (fs.existsSync(refPath)) {
          commitHash = fs.readFileSync(refPath, "utf-8").trim();
        }
      }
    }
    return c.json({
      commit: commitHash,
      nodeEnv: process.env.NODE_ENV,
      pwd: process.cwd(),
    });
  } catch {
    return c.json({ error: "failed" });
  }
});

// NEW seed endpoint - registered as separate Hono app to bypass cache
app.route("/api/seed-new", (await import("./seed-route.ts")).default);

// Full seed endpoint with 300+ cars, 40+ dealers, 50+ sellers
app.get("/api/seed", async (c) => {
  try {
    const { runFullSeed } = await import("./seed-data");
    const result = await runFullSeed();
    return c.json({ success: true, message: "Full platform seeded!", ...result });
  } catch (err: any) {
    console.error("Seed error:", err);
    return c.json({ success: false, error: err?.message || String(err) }, 500);
  }
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
