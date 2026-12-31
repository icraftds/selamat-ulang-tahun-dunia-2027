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

export function Music({ src }: { src: string | null }) {
  const available = Boolean(src);
  const audio = useRef<HTMLAudioElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    pointerId: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const autoplayArmed = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player || !available) return;
    player.volume = 0.35;

    const removeGestureListeners = () => {
      document.removeEventListener("pointerdown", startOnGesture);
      document.removeEventListener("touchstart", startOnGesture);
      document.removeEventListener("keydown", startOnGesture);
    };

    const startOnGesture = (event: Event) => {
      if ((event.target as HTMLElement)?.closest?.(".music-float")) return;
      removeGestureListeners();
      if (autoplayArmed.current && player.paused) {
        autoplayArmed.current = false;
        void player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    };

    // Coba langsung nyalakan otomatis saat halaman dibuka
    if (autoplayArmed.current && player.paused) {
      void player
        .play()
        .then(() => {
          autoplayArmed.current = false;
          setPlaying(true);
        })
        .catch(() => {
          // Jika browser memblokir autoplay sebelum interaksi, otomatis nyala di sentuhan pertama
          document.addEventListener("pointerdown", startOnGesture, { passive: true });
          document.addEventListener("touchstart", startOnGesture, { passive: true });
          document.addEventListener("keydown", startOnGesture);
        });
    }

    return removeGestureListeners;
  }, [available]);

  useEffect(() => {
    const resize = () =>
      setPosition((current) =>
        current && panel.current ? clampPosition(current, panel.current) : current,
      );
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  function beginDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!panel.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    const rect = panel.current.getBoundingClientRect();
    suppressClick.current = false;
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!panel.current || drag.current?.pointerId !== event.pointerId) return;
    const dist = Math.hypot(
      event.clientX - drag.current.startX,
      event.clientY - drag.current.startY,
    );
    if (!drag.current.moved && dist < 12) return;
    if (!drag.current.moved) {
      drag.current.moved = true;
      suppressClick.current = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
    setPosition(
      clampPosition(
        { left: event.clientX - drag.current.x, top: event.clientY - drag.current.y },
        panel.current,
      ),
    );
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    const wasMoved = drag.current.moved;
    drag.current = null;
    setDragging(false);
    if (wasMoved && event.currentTarget.hasPointerCapture(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore
      }
    }
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    if (!panel.current) return;
    if (event.key === "Escape") {
      setPosition(null);
      return;
    }
    const moves: Record<string, Position> = {
      ArrowLeft: { left: -24, top: 0 },
      ArrowRight: { left: 24, top: 0 },
      ArrowUp: { left: 0, top: -24 },
      ArrowDown: { left: 0, top: 24 },
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const rect = panel.current.getBoundingClientRect();
    setPosition(
      clampPosition({ left: rect.left + move.left, top: rect.top + move.top }, panel.current),
    );
  }

  async function toggle() {
    const player = audio.current;
    if (!player) return;
    autoplayArmed.current = false;
    setUnavailable(false);
    if (!player.paused) {
      player.pause();
      setPlaying(false);
      return;
    }
    try {
      player.volume = 0.35;
      await player.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (suppressClick.current && event.detail !== 0) {
      suppressClick.current = false;
      return;
    }
    if (available) {
      void toggle();
    }
  }

  return (
    <div
      ref={panel}
      className={"music-float" + (dragging ? " music-float--dragging" : "")}
      style={
        position
          ? { left: position.left, top: position.top, right: "auto", bottom: "auto" }
          : undefined
      }
    >
      {available && src && (
        <audio
          ref={audio}
          src={src}
          autoPlay
          loop
          preload="auto"
          playsInline
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setUnavailable(true)}
        />
      )}
      <button
        className={"music-toggle" + (playing ? " music-toggle--playing" : "")}
        type="button"
        aria-pressed={playing}
        aria-disabled={unavailable || !available}
        aria-label={
          unavailable || !available
            ? "Musik belum tersedia"
            : playing
              ? "Matikan musik"
              : "Nyalakan musik"
        }
        onClick={handleClick}
        title={
          unavailable || !available
            ? "Musik belum tersedia"
            : playing
              ? "Musik ON (klik untuk matikan)"
              : "Musik OFF (klik untuk nyalakan)"
        }
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={moveWithKeyboard}
      >
        <span className="music-note" aria-hidden="true">
          {playing ? "♫" : "✕"}
        </span>
      </button>
    </div>
  );
}
