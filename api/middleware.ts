import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const createRouter = t.router;
export const publicQuery = t.procedure;

const requireAuth = t.middleware(async (opts) => {
  const { ctx } = opts;
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required" });
  }
  return opts.next({ ctx: { ...ctx, user: ctx.user } });
});

const requireAdmin = t.middleware(async (opts) => {
  const { ctx } = opts;
  if (!ctx.user || ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return opts.next({ ctx: { ...ctx, user: ctx.user } });
});

const requireDealer = t.middleware(async (opts) => {
  const { ctx } = opts;
  if (!ctx.dealer) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Dealer authentication required" });
  }
  return opts.next({ ctx: { ...ctx, dealer: ctx.dealer } });
});

const requireSeller = t.middleware(async (opts) => {
  const { ctx } = opts;
  if (!ctx.seller) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Seller authentication required" });
  }
  return opts.next({ ctx: { ...ctx, seller: ctx.seller } });
});

export const authedQuery = t.procedure.use(requireAuth);
export const adminQuery = t.procedure.use(requireAuth).use(requireAdmin);
export const dealerQuery = t.procedure.use(requireDealer);
export const dealerMutation = t.procedure.use(requireDealer);
export const sellerQuery = t.procedure.use(requireSeller);
export const sellerMutation = t.procedure.use(requireSeller);
export const publicMutation = t.procedure;
