"use client";
import { useEffect, useRef, useState } from "react";

export function Music({available}: {available:boolean}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player || !available) return;
    player.volume = 0.32;
    const start = (event: PointerEvent) => {
      if ((event.target as HTMLElement)?.closest(".music-toggle")) return;
      document.removeEventListener("pointerdown", start);
      let enabled = true;
      try { enabled = localStorage.getItem("new-year-music") !== "off"; } catch {}
      if (enabled) void player.play().catch(() => setPlaying(false));
    };
    document.addEventListener("pointerdown", start);
    return () => document.removeEventListener("pointerdown", start);
  }, [available]);

  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      try { localStorage.setItem("new-year-music","off"); } catch {}
      return;
    }
    try {
      await player.play();
      try { localStorage.setItem("new-year-music","on"); } catch {}
    } catch { setPlaying(false); }
  }

  return <>
    {available && <audio ref={audio} src="/audio/new-year.wav" loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setUnavailable(true)} />}
    <button className="music-toggle" type="button" aria-pressed={playing} onClick={toggle} disabled={unavailable || !available} title={unavailable || !available ? "Musik belum tersedia" : playing ? "Jeda musik" : "Putar musik"}>
      <span className="music-note" aria-hidden="true">♫</span>{unavailable || !available ? "Musik belum tersedia" : playing ? "Musik aktif" : "Putar musik"}
    </button>
  </>;
}
