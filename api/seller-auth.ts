import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb } from "./queries/connection.ts";
import { individualSellers } from "@db/schema";
import { eq } from "drizzle-orm";

const SELLER_JWT_SECRET = process.env.SELLER_JWT_SECRET || "availcar-seller-secret-key-2024";

export async function hashSellerPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifySellerPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateSellerToken(sellerId: number): string {
  return jwt.sign({ sellerId }, SELLER_JWT_SECRET, { expiresIn: "7d" });
}

export async function verifySellerToken(token: string) {
  const decoded = jwt.verify(token, SELLER_JWT_SECRET) as { sellerId: number };
  const db = getDb();
  const seller = await db.select().from(individualSellers).where(eq(individualSellers.id, decoded.sellerId)).limit(1);
  if (!seller.length || seller[0].status !== "approved") {
    throw new Error("Invalid or unauthorized seller");
  }
  return {
    id: seller[0].id,
    name: seller[0].name,
    status: seller[0].status,
  };
}
