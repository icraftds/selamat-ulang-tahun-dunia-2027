"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

type Position = { left: number; top: number };

function clampPosition(position: Position, panel: HTMLElement): Position {
  return {
    left: Math.max(8, Math.min(position.left, window.innerWidth - panel.offsetWidth - 8)),
    top: Math.max(8, Math.min(position.top, window.innerHeight - panel.offsetHeight - 8)),
  };
}

export function Music({available}: {available:boolean}) {
  const audio = useRef<HTMLAudioElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{pointerId:number; x:number; y:number; startX:number; startY:number; moved:boolean}|null>(null);
  const suppressClick = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [position, setPosition] = useState<Position|null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player || !available) return;
    player.volume = 0.32;
    const start = (event: globalThis.PointerEvent) => {
      if ((event.target as HTMLElement)?.closest(".music-float")) return;
      document.removeEventListener("pointerdown", start);
      let enabled = true;
      try { enabled = localStorage.getItem("new-year-music") !== "off"; } catch {}
      if (enabled) void player.play().catch(() => setPlaying(false));
    };
    document.addEventListener("pointerdown", start);
    return () => document.removeEventListener("pointerdown", start);
  }, [available]);

  useEffect(() => {
    const resize = () => setPosition(current => current && panel.current ? clampPosition(current,panel.current) : current);
    window.addEventListener("resize",resize);
    return () => window.removeEventListener("resize",resize);
  }, []);

  function beginDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!panel.current || event.button !== 0) return;
    const rect = panel.current.getBoundingClientRect();
    suppressClick.current = false;
    drag.current = {pointerId:event.pointerId,x:event.clientX-rect.left,y:event.clientY-rect.top,startX:event.clientX,startY:event.clientY,moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!panel.current || drag.current?.pointerId !== event.pointerId) return;
    if (!drag.current.moved && Math.hypot(event.clientX-drag.current.startX,event.clientY-drag.current.startY)<7) return;
    if (!drag.current.moved) {
      drag.current.moved = true;
      suppressClick.current = true;
      setDragging(true);
    }
    setPosition(clampPosition({left:event.clientX-drag.current.x,top:event.clientY-drag.current.y},panel.current));
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    if (!panel.current) return;
    if (event.key === "Escape") { setPosition(null); return; }
    const moves: Record<string,Position> = {
      ArrowLeft:{left:-24,top:0}, ArrowRight:{left:24,top:0},
      ArrowUp:{left:0,top:-24}, ArrowDown:{left:0,top:24},
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const rect = panel.current.getBoundingClientRect();
    setPosition(clampPosition({left:rect.left+move.left,top:rect.top+move.top},panel.current));
  }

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

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (suppressClick.current && event.detail !== 0) {
      suppressClick.current = false;
      return;
    }
    if (available && !unavailable) void toggle();
  }

  return <div ref={panel} className={"music-float"+(dragging?" music-float--dragging":"")} style={position?{left:position.left,top:position.top,right:"auto",bottom:"auto"}:undefined}>
    {available && <audio ref={audio} src="/audio/new-year.wav" loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setUnavailable(true)} />}
    <button className={"music-toggle"+(playing?" music-toggle--playing":"")} type="button" aria-pressed={playing} aria-disabled={unavailable || !available} aria-label={unavailable || !available ? "Musik belum tersedia; dapat digeser" : playing ? "Matikan musik; dapat digeser" : "Nyalakan musik; dapat digeser"} onClick={handleClick} title={unavailable || !available ? "Musik belum tersedia" : playing ? "Matikan musik" : "Nyalakan musik"} onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={moveWithKeyboard}>
      <span className="music-note" aria-hidden="true">♫</span>
    </button>
  </div>;
}
