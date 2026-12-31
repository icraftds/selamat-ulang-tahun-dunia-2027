"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import type { WishCardData } from "@/lib/inspirations";

interface WishFeedProps {
  initialItems: WishCardData[];
  total: number;
  initialPage?: number;
  pageSize: number;
  syncUrl?: boolean;
}

export function WishFeed({
  initialItems,
  total: initialTotal,
  initialPage = 1,
  pageSize,
  syncUrl = false,
}: WishFeedProps) {
  const [items, setItems] = useState<WishCardData[]>(initialItems);
  const [total, setTotal] = useState<number>(initialTotal);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [loadedPage, setLoadedPage] = useState<number>(initialPage);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSwitchingPage, setIsSwitchingPage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const sentinelRef = useRef<HTMLDivElement>(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasMore = loadedPage < totalPages;

  const fetchPage = useCallback(
    async (targetPage: number, mode: "append" | "replace") => {
      if (mode === "append") {
        setIsLoadingMore(true);
      } else {
        setIsSwitchingPage(true);
      }
      setErrorMsg("");

      try {
        const res = await fetch(
          `/api/wishes?page=${targetPage}&limit=${pageSize}`,
          { headers: { Accept: "application/json" } },
        );
        if (!res.ok) throw new Error("Gagal memuat ucapan.");
        const data = (await res.json()) as {
          items: WishCardData[];
          total: number;
          page: number;
        };

        setTotal(data.total);
        if (mode === "append") {
          setItems((prev) => {
            const seen = new Set(prev.map((w) => w.id));
            const next = [...prev];
            for (const w of data.items) {
              if (!seen.has(w.id)) next.push(w);
            }
            return next;
          });
          setLoadedPage(data.page);
        } else {
          setItems(data.items);
          setCurrentPage(data.page);
          setLoadedPage(data.page);
          if (syncUrl && typeof window !== "undefined") {
            const nextUrl =
              data.page <= 1 ? "/wishes" : `/wishes?page=${data.page}`;
            window.history.replaceState(null, "", nextUrl);
          }
        }
      } catch {
        setErrorMsg("Sebagian ucapan belum dapat dimuat. Coba lagi.");
      } finally {
        setIsLoadingMore(false);
        setIsSwitchingPage(false);
      }
    },
    [pageSize, syncUrl],
  );

  // Lazy load next batch automatically when scrolling near bottom
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isLoadingMore || isSwitchingPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchPage(loadedPage + 1, "append");
        }
      },
      { rootMargin: "220px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchPage, hasMore, isLoadingMore, isSwitchingPage, loadedPage]);

  function getPageNumbers(): Array<number | "..."> {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | "..."> = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push("...");
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  return (
    <div className="wish-feed">
      {isSwitchingPage ? (
        <CardsSkeleton count={Math.min(pageSize, 6)} />
      ) : (
        <WishCards items={items} />
      )}

      {isLoadingMore && (
        <div className="wish-feed-loading" aria-live="polite">
          <CardsSkeleton count={3} />
        </div>
      )}

      {errorMsg && <p className="wish-feed-error">{errorMsg}</p>}

      {/* Invisible IntersectionObserver sentinel for scroll lazy-loading */}
      {hasMore && <div ref={sentinelRef} className="wish-feed-sentinel" aria-hidden="true" />}

      {totalPages > 1 && (
        <nav className="wish-pagination" aria-label="Navigasi halaman ucapan">
          <div className="wish-pagination-meta">
            Menampilkan <strong>{items.length}</strong> dari{" "}
            <strong>{total}</strong> harapan · Hal {loadedPage} / {totalPages}
          </div>

          <div className="wish-pagination-controls">
            <button
              type="button"
              className="page-btn"
              aria-label="Halaman sebelumnya"
              disabled={currentPage <= 1 || isSwitchingPage}
              onClick={() => void fetchPage(currentPage - 1, "replace")}
            >
              <span aria-hidden="true">‹</span>
              <span className="page-btn-label">Sebelumnya</span>
            </button>

            <div className="page-numbers">
              {getPageNumbers().map((p, idx) =>
                p === "..." ? (
                  <span key={`dots-${idx}`} className="page-dots">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={
                      p === currentPage || (p >= currentPage && p <= loadedPage)
                        ? "page-num page-num--active"
                        : "page-num"
                    }
                    aria-current={p === currentPage ? "page" : undefined}
                    disabled={isSwitchingPage}
                    onClick={() => void fetchPage(p, "replace")}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              className="page-btn"
              aria-label="Halaman berikutnya"
              disabled={loadedPage >= totalPages || isSwitchingPage}
              onClick={() => void fetchPage(loadedPage + 1, "replace")}
            >
              <span className="page-btn-label">Berikutnya</span>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
