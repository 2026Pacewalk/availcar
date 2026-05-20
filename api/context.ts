import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "@db/schema";
import { authenticateRequest } from "./kimi/auth";
import { verifyDealerToken } from "./dealer-auth";
import { verifySellerToken } from "./seller-auth";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
  dealer?: { id: number; dealerName: string; status: string };
  seller?: { id: number; name: string; status: string };
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  try {
    ctx.user = await authenticateRequest(opts.req.headers);
  } catch {
    // Auth is optional
  }

  try {
    const dealerToken = opts.req.headers.get("x-dealer-token");
    if (dealerToken) {
      ctx.dealer = await verifyDealerToken(dealerToken);
    }
  } catch {
    // Dealer auth is optional
  }

  try {
    const sellerToken = opts.req.headers.get("x-seller-token");
    if (sellerToken) {
      ctx.seller = await verifySellerToken(sellerToken);
    }
  } catch {
    // Individual seller auth is optional
  }

  return ctx;
}
