"use client";
export function Celebrate() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("celebrate"))}><span aria-hidden="true">✦</span> Nyalakan langit!</button>;
}
