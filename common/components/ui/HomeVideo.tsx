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

/**
 * Vídeo de la sección «Sobre nosotros»: carga diferida al acercarse al viewport,
 * reproducción en bucle silenciado y pausa automática si está activo el movimiento reducido.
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
      <video
        ref={videoRef}
        src={nearViewport ? src : undefined}
        poster={poster}
        aria-label={label}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={handlePlay}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
