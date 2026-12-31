import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { count, eq, ilike, ne, or, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { wishes } from "./schema";
import type { WishCardData, WishDetailData } from "./inspirations";

export const WISH_LIST_CACHE_TAG = "wish-list";
export const WISH_PAGE_SIZE = 12;

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing");
  return drizzle(neon(url));
}

function isWishId(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

const cachedList = unstable_cache(
  async (limit: number, offset: number, excludedId: string | null): Promise<WishCardData[]> => {
    const rows = await db().select({
      id: wishes.id,
      from: wishes.from,
      to: wishes.to,
      message: sql<string>`left(${wishes.message}, 500)`,
      createdAt: wishes.createdAt,
    }).from(wishes)
      .where(excludedId ? ne(wishes.id, excludedId) : undefined)
      .orderBy(sql`${wishes.createdAt} DESC NULLS LAST`, sql`${wishes.id} DESC NULLS LAST`)
      .limit(limit).offset(offset);
    return rows.map(row => ({...row, createdAt: row.createdAt.toISOString()}));
  },
  ["wish-cards-v2"],
  { revalidate: 60, tags: [WISH_LIST_CACHE_TAG] },
);

const cachedCount = unstable_cache(
  async () => {
    const [row] = await db().select({total: count()}).from(wishes);
    return row.total;
  },
  ["wish-count-v2"],
  { revalidate: 60, tags: [WISH_LIST_CACHE_TAG] },
);

const cachedDetail = unstable_cache(
  async (id: string): Promise<WishDetailData | null> => {
    const [wish] = await db()
      .select({
        id: wishes.id,
        from: wishes.from,
        to: wishes.to,
        message: wishes.message,
        goals: wishes.goals,
        createdAt: wishes.createdAt,
      })
      .from(wishes)
      .where(eq(wishes.id, id))
      .limit(1);
    return wish ? { ...wish, createdAt: wish.createdAt.toISOString() } : null;
  },
  ["wish-detail-v2"],
  { revalidate: 300 },
);

export async function listWishes(limit = WISH_PAGE_SIZE, offset = 0, excludeId?: string) {
  if (!databaseConfigured()) return [];
  return cachedList(limit, offset, excludeId && isWishId(excludeId) ? excludeId : null);
}

export async function countWishes() {
  if (!databaseConfigured()) return 0;
  return cachedCount();
}

function escapeLike(input: string) {
  return input.replace(/[%_\\]/g, "\\$&");
}

export async function searchWishes(query: string, limit = WISH_PAGE_SIZE, offset = 0): Promise<WishCardData[]> {
  const clean = query.trim().slice(0, 100);
  if (!databaseConfigured() || !clean) return [];
  const pattern = `%${escapeLike(clean)}%`;
  const rows = await db()
    .select({
      id: wishes.id,
      from: wishes.from,
      to: wishes.to,
      message: sql<string>`left(${wishes.message}, 500)`,
      createdAt: wishes.createdAt,
    })
    .from(wishes)
    .where(
      or(
        ilike(wishes.from, pattern),
        ilike(wishes.to, pattern),
        ilike(wishes.message, pattern),
      ),
    )
    .orderBy(sql`${wishes.createdAt} DESC NULLS LAST`, sql`${wishes.id} DESC NULLS LAST`)
    .limit(limit)
    .offset(offset);
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export async function countSearchWishes(query: string): Promise<number> {
  const clean = query.trim().slice(0, 100);
  if (!databaseConfigured() || !clean) return 0;
  const pattern = `%${escapeLike(clean)}%`;
  const [row] = await db()
    .select({ total: count() })
    .from(wishes)
    .where(
      or(
        ilike(wishes.from, pattern),
        ilike(wishes.to, pattern),
        ilike(wishes.message, pattern),
      ),
    );
  return row?.total ?? 0;
}

export async function findWish(id: string) {
  if (!databaseConfigured() || !isWishId(id)) return null;
  return cachedDetail(id);
}

export async function createWish(
  input: Pick<typeof wishes.$inferInsert, "from" | "to" | "message" | "goals" | "contact">,
) {
  const [wish] = await db().insert(wishes).values(input).returning({ id: wishes.id });
  return wish.id;
}
