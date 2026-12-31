import { NextResponse, type NextRequest } from "next/server";
import { countWishes, listWishes, WISH_PAGE_SIZE } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? String(WISH_PAGE_SIZE));

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 100_000
      ? rawPage
      : 1;
  const limit =
    Number.isSafeInteger(rawLimit) && rawLimit >= 3 && rawLimit <= 36
      ? rawLimit
      : WISH_PAGE_SIZE;

  try {
    const [items, total] = await Promise.all([
      listWishes(limit, (page - 1) * limit),
      countWishes(),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return NextResponse.json(
      {
        items,
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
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
