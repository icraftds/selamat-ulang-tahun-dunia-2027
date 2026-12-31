"use client";
import { useEffect } from "react";

export function AfterSave({saved}: {saved:boolean}) {
  useEffect(() => {
    if (saved) {
      window.dispatchEvent(new Event("celebrate"));
      const url = new URL(window.location.href);
      url.searchParams.delete("saved");
      window.history.replaceState(window.history.state,"",url);
    }
  }, [saved]);
  return saved ? <p id="detail-notice" role="status">Ucapanmu sudah tersimpan. Selamat tahun baru! ✨</p> : null;
}
