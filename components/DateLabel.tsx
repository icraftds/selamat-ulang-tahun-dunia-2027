"use client";
import { useEffect, useState } from "react";

export function DateLabel({initial, yearOnly = false}: {initial: string; yearOnly?: boolean}) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const tick = () => setNow(new Date().toISOString());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);
  const date = new Date(now);
  const formatted = yearOnly
    ? new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" }).format(date)
    : new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
        .format(date)
        .toUpperCase();
  return <span suppressHydrationWarning>{formatted}</span>;
}
