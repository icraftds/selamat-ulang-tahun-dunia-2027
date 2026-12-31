"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function DataLoadError({message}: {message:string}) {
  const router = useRouter();
  const [pending,startTransition] = useTransition();
  return <div className="data-error" role="status">
    <p>{message}</p>
    <button className="secondary-link" type="button" disabled={pending} onClick={()=>startTransition(()=>router.refresh())}>{pending?"Memuat…":"Coba lagi"}</button>
  </div>;
}
