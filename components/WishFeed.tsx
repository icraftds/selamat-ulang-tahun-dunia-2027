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
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSwitchingPage, setIsSwitchingPage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const sentinelRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const didMountSearch = useRef(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasMore = loadedPage < totalPages;

  const fetchPage = useCallback(
    async (
      targetPage: number,
      mode: "append" | "replace",
      queryOverride?: string,
    ) => {
      const q = (queryOverride !== undefined ? queryOverride : activeQuery).trim();

      if (mode === "replace") {
        abortRef.current?.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      if (mode === "append") {
        setIsLoadingMore(true);
      } else {
        setIsSwitchingPage(true);
      }
      setErrorMsg("");

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(pageSize),
        });
        if (q) params.set("q", q);

        const res = await fetch(`/api/wishes?${params.toString()}`, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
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
          if (syncUrl && !q && typeof window !== "undefined") {
            const nextUrl =
              data.page <= 1 ? "/wishes" : `/wishes?page=${data.page}`;
            window.history.replaceState(null, "", nextUrl);
          }
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMsg("Sebagian ucapan belum dapat dimuat. Coba lagi.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMore(false);
          setIsSwitchingPage(false);
        }
      }
    },
    [activeQuery, pageSize, syncUrl],
  );

  // Debounced live search (300ms)
  useEffect(() => {
    if (!didMountSearch.current) {
      didMountSearch.current = true;
      return;
    }
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setActiveQuery(trimmed);
      if (trimmed === "" && initialPage === 1) {
        setItems(initialItems);
        setTotal(initialTotal);
        setCurrentPage(1);
        setLoadedPage(1);
        setErrorMsg("");
        return;
      }
      void fetchPage(1, "replace", trimmed);
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchPage, initialItems, initialPage, initialTotal, searchInput]);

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
      {/* Ideal Search Bar */}
      <form
        className="wish-search-bar"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = searchInput.trim();
          setActiveQuery(trimmed);
          void fetchPage(1, "replace", trimmed);
        }}
      >
        <span className="wish-search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Cari nama pengirim, penerima, atau isi ucapanmu…"
          aria-label="Cari ucapan harapan"
          className="wish-search-input"
        />
        {searchInput && (
          <button
            type="button"
            className="wish-search-clear"
            aria-label="Hapus pencarian"
            onClick={() => setSearchInput("")}
          >
            ×
          </button>
        )}
      </form>

      {activeQuery && !isSwitchingPage && (
        <p className="wish-search-status">
          {total > 0 ? (
            <>
              Ditemukan <strong>{total}</strong> harapan untuk &ldquo;{activeQuery}&rdquo;
            </>
          ) : (
            <>
              Belum ketemu harapan untuk &ldquo;{activeQuery}&rdquo; — coba nama panggilan atau kata lain.
            </>
          )}
        </p>
      )}

      {isSwitchingPage ? (
        <CardsSkeleton count={Math.min(pageSize, 6)} />
      ) : items.length > 0 ? (
        <WishCards items={items} />
      ) : (
        <div className="empty-state">
          Tidak ada ucapan yang cocok dengan pencarianmu.{" "}
          <button
            type="button"
            className="wish-reset-link"
            onClick={() => setSearchInput("")}
          >
            Tampilkan semua ucapan
          </button>
        </div>
      )}

      {isLoadingMore && (
        <div className="wish-feed-loading" aria-live="polite">
          <CardsSkeleton count={3} />
        </div>
      )}

      {errorMsg && <p className="wish-feed-error">{errorMsg}</p>}

      {hasMore && (
        <div ref={sentinelRef} className="wish-feed-sentinel" aria-hidden="true" />
      )}

      {totalPages > 1 && items.length > 0 && (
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
