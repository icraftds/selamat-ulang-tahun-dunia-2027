import { NextResponse, type NextRequest } from "next/server";
import {
  countSearchWishes,
  countWishes,
  listWishes,
  searchWishes,
  WISH_PAGE_SIZE,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? String(WISH_PAGE_SIZE));
  const query = (searchParams.get("q") ?? "").trim().slice(0, 100);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 100_000
      ? rawPage
      : 1;
  const limit =
    Number.isSafeInteger(rawLimit) && rawLimit >= 1 && rawLimit <= WISH_PAGE_SIZE
      ? rawLimit
      : WISH_PAGE_SIZE;

  try {
    const offset = (page - 1) * limit;
    const [items, total] = query
      ? await Promise.all([
          searchWishes(query, limit, offset),
          countSearchWishes(query),
        ])
      : await Promise.all([listWishes(limit, offset), countWishes()]);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return NextResponse.json(
      {
        items,
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
        q: query,
      },
      {
        headers: {
          "Cache-Control": query
            ? "private, no-store"
            : "public, s-maxage=30, stale-while-revalidate=60",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar harapan." },
      { status: 500 },
    );
  }
}
