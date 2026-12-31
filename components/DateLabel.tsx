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
  return <span suppressHydrationWarning>{yearOnly ? date.getFullYear() : new Intl.DateTimeFormat("id-ID", {day:"2-digit",month:"long",year:"numeric"}).format(date).toUpperCase()}</span>;
}
