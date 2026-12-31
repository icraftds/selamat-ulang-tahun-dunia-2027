"use client";
import { useState } from "react";

export function ShareLink() {
  const [status,setStatus] = useState("");
  const [fallback,setFallback] = useState("");
  async function copy() {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link disalin! Simpan dan buka kembali suatu hari nanti.");
      setFallback("");
    } catch {
      setFallback(url);
      setStatus("Salin link ucapan dari kolom berikut.");
    }
  }
  return <section className="share-panel" aria-label="Simpan link kenangan">
    <div><h2>Simpan untuk nanti.</h2><p>Salin link ini agar kenanganmu bisa dibaca kembali di hari-hari mendatang.</p></div>
    <button type="button" onClick={copy}>⧉ Salin link ucapan</button>
    {fallback && <input className="copy-fallback" aria-label="Link ucapan" readOnly value={fallback} onFocus={event=>event.target.select()} />}
    {status && <span className="share-status" role="status">{status}</span>}
  </section>;
}
