"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

function PendingIndicator() {
  const { pending } = useLinkStatus();
  return pending ? <span className="route-progress" role="status" aria-label="Membuka halaman" /> : null;
}

export function RouteLink({className, children, ...props}: ComponentProps<typeof Link>) {
  return <Link {...props} className={["route-link",className].filter(Boolean).join(" ")}>{children}<PendingIndicator /></Link>;
}
