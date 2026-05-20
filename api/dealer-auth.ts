import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb } from "./queries/connection.ts";
import { dealers } from "@db/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.DEALER_JWT_SECRET || "availcar-dealer-secret-key-2024";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateDealerToken(dealerId: number): string {
  return jwt.sign({ dealerId }, JWT_SECRET, { expiresIn: "7d" });
}

export async function verifyDealerToken(token: string) {
  const decoded = jwt.verify(token, JWT_SECRET) as { dealerId: number };
  const db = getDb();
  const dealer = await db.select().from(dealers).where(eq(dealers.id, decoded.dealerId)).limit(1);
  if (!dealer.length || dealer[0].status !== "approved") {
    throw new Error("Invalid or unauthorized dealer");
  }
  return {
    id: dealer[0].id,
    dealerName: dealer[0].dealerName,
    status: dealer[0].status,
  };
}
