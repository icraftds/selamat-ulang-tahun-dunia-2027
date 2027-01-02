"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import type { WishCardData } from "@/lib/inspirations";

const MAX_PAGE_SIZE = 15;

interface WishFeedProps {
  initialItems: WishCardData[];
  total: number;
  initialPage?: number;
  pageSize?: number;
  syncUrl?: boolean;
}

export function WishFeed({
  initialItems,
  total: initialTotal,
  initialPage = 1,
  pageSize = MAX_PAGE_SIZE,
  syncUrl = false,
}: WishFeedProps) {
  const effectivePageSize = Math.min(Math.max(1, pageSize), MAX_PAGE_SIZE);
  const [items, setItems] = useState<WishCardData[]>(() =>
    initialItems.slice(0, effectivePageSize),
  );
  const [total, setTotal] = useState<number>(initialTotal);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isSwitchingPage, setIsSwitchingPage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const feedRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const didMountSearch = useRef(false);

  const totalPages = Math.max(1, Math.ceil(total / effectivePageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = total === 0 ? 0 : (safeCurrentPage - 1) * effectivePageSize + 1;
  const endItem = total === 0 ? 0 : Math.min(total, startItem + items.length - 1);

  const fetchPage = useCallback(
    async (
      targetPage: number,
      queryOverride?: string,
      shouldScroll = false,
    ) => {
      const q = (queryOverride !== undefined ? queryOverride : activeQuery).trim();
      const nextPage = Math.max(1, targetPage);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsSwitchingPage(true);
      setErrorMsg("");

      if (shouldScroll) {
        feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: String(effectivePageSize),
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
        setItems(data.items.slice(0, effectivePageSize));
        setCurrentPage(data.page);

        if (syncUrl && !q && typeof window !== "undefined") {
          const nextUrl =
            data.page <= 1 ? "/wishes" : `/wishes?page=${data.page}`;
          window.history.replaceState(null, "", nextUrl);
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMsg("Sebagian ucapan belum dapat dimuat. Coba lagi.");
      } finally {
        if (!controller.signal.aborted) {
          setIsSwitchingPage(false);
        }
      }
    },
    [activeQuery, effectivePageSize, syncUrl],
  );

  const handlePageChange = useCallback(
    (targetPage: number) => {
      if (isSwitchingPage) return;
      const clamped = Math.min(Math.max(1, targetPage), totalPages);
      if (clamped === safeCurrentPage) return;
      void fetchPage(clamped, undefined, true);
    },
    [fetchPage, isSwitchingPage, safeCurrentPage, totalPages],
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
        abortRef.current?.abort();
        setItems(initialItems.slice(0, effectivePageSize));
        setTotal(initialTotal);
        setCurrentPage(1);
        setErrorMsg("");
        setIsSwitchingPage(false);
        if (syncUrl && typeof window !== "undefined") {
          window.history.replaceState(null, "", "/wishes");
        }
        return;
      }
      void fetchPage(1, trimmed, false);
    }, 300);

    return () => clearTimeout(timer);
  }, [
    effectivePageSize,
    fetchPage,
    initialItems,
    initialPage,
    initialTotal,
    searchInput,
    syncUrl,
  ]);

  function getPageNumbers(): Array<number | "..."> {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | "..."> = [1];
    const start = Math.max(2, safeCurrentPage - 1);
    const end = Math.min(totalPages - 1, safeCurrentPage + 1);
    if (start > 2) pages.push("...");
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  return (
    <div ref={feedRef} className="wish-feed">
      {/* Ideal Search Bar */}
      <form
        className="wish-search-bar"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = searchInput.trim();
          setActiveQuery(trimmed);
          void fetchPage(1, trimmed, false);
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
        <CardsSkeleton count={Math.min(effectivePageSize, 6)} />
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

      {errorMsg && <p className="wish-feed-error">{errorMsg}</p>}

      {totalPages > 1 && items.length > 0 && (
        <nav className="wish-pagination" aria-label="Navigasi halaman ucapan">
          <div className="wish-pagination-meta">
            Menampilkan <strong>{startItem}–{endItem}</strong> dari{" "}
            <strong>{total}</strong> harapan · Hal {safeCurrentPage} / {totalPages}
          </div>

          <div className="wish-pagination-controls">
            <button
              type="button"
              className="page-btn"
              aria-label="Halaman sebelumnya"
              disabled={safeCurrentPage <= 1 || isSwitchingPage}
              onClick={() => handlePageChange(safeCurrentPage - 1)}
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
                      p === safeCurrentPage
                        ? "page-num page-num--active"
                        : "page-num"
                    }
                    aria-current={p === safeCurrentPage ? "page" : undefined}
                    disabled={isSwitchingPage}
                    onClick={() => handlePageChange(p)}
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
              disabled={safeCurrentPage >= totalPages || isSwitchingPage}
              onClick={() => handlePageChange(safeCurrentPage + 1)}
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
