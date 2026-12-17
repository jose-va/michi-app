"use client";

import { useEffect, useRef, useState } from "react";
import { observeNearViewport } from "@/common/utils/lazy-map-load";
import { cn } from "@/lib/utils";

type HomeVideoProps = {
  src: string;
  poster: string;
  label: string;
  className?: string;
};

const VIDEO_LOAD_ROOT_MARGIN = "600px";

/**
 * Vídeo de la home: carga diferida al acercarse al viewport, reproducción en
 * bucle silenciado y pausa automática si está activo el movimiento reducido.
 * Mantiene el primer frame como fondo para evitar parpadeos al iniciar el vídeo.
 */
export function HomeVideo({ src, poster, label, className }: HomeVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    if (nearViewport) return;
    return observeNearViewport(
      containerRef.current,
      () => setNearViewport(true),
      typeof IntersectionObserver === "undefined" ? undefined : IntersectionObserver,
      VIDEO_LOAD_ROOT_MARGIN,
    );
  }, [nearViewport]);

  function handlePlay() {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      videoRef.current?.pause();
    }
  }

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-zinc-950", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        width={720}
        height={1280}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <video
        ref={videoRef}
        src={nearViewport ? src : undefined}
        poster={poster}
        aria-label={label}
        autoPlay
        muted
        loop
        playsInline
        preload={nearViewport ? "auto" : "none"}
        onPlay={handlePlay}
        className="relative h-full w-full object-cover"
      />
    </div>
  );
}
