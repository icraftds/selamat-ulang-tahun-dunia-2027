import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { desc, eq } from "drizzle-orm";
import { wishes } from "./schema";

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing");
  return drizzle(neon(url));
}

export async function listWishes() {
  if (!databaseConfigured()) return [];
  return db().select().from(wishes).orderBy(desc(wishes.createdAt));
}

export async function findWish(id: string) {
  if (!databaseConfigured() || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const [wish] = await db().select().from(wishes).where(eq(wishes.id, id)).limit(1);
  return wish ?? null;
}

export async function createWish(input: Pick<typeof wishes.$inferInsert, "from" | "to" | "message" | "goals">) {
  const [wish] = await db().insert(wishes).values(input).returning({ id: wishes.id });
  return wish.id;
}
