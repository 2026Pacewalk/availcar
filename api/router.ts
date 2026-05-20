import { authRouter } from "./auth-router";
import { carRouter } from "./car-router";
import { dealerRouter } from "./dealer-router";
import { sellerRouter } from "./seller-router";
import { masterRouter } from "./master-router";
import { billingRouter } from "./billing-router";
import { couponRouter } from "./coupon-router";
import { settingsRouter } from "./settings-router";
import { leadRouter } from "./lead-router";
import { loanRouter } from "./loan-router";
import { sellCarRouter } from "./sell-car-router";
import { testimonialRouter } from "./testimonial-router";
import { analyticsRouter } from "./analytics-router";
import { trackingRouter } from "./tracking-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  car: carRouter,
  dealer: dealerRouter,
  seller: sellerRouter,
  lead: leadRouter,
  loan: loanRouter,
  sellCar: sellCarRouter,
  testimonial: testimonialRouter,
  analytics: analyticsRouter,
  tracking: trackingRouter,
  master: masterRouter,
  billing: billingRouter,
  coupon: couponRouter,
  settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
