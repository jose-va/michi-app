"use client";

import { useEffect, useRef } from "react";
import {
  CHRISTMAS_BACKDROP_MAX_OPACITY,
  DARK_BACKDROP_GRADIENT_CLASS,
  HOME_BACKDROP_START_SECTION_ID,
  computePersistentBackdropOpacity,
} from "@/common/utils/christmas-backdrop";

interface ChristmasScrollBackdropProps {
  targetId?: string;
  maxOpacity?: number;
}

export function ChristmasScrollBackdrop({
  targetId = HOME_BACKDROP_START_SECTION_ID,
  maxOpacity = CHRISTMAS_BACKDROP_MAX_OPACITY,
}: ChristmasScrollBackdropProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const target = document.getElementById(targetId);
    if (!overlay || !target) return;

    let frameId: number | null = null;
    let lastOpacity = -1;

    const update = () => {
      const nextOpacity = computePersistentBackdropOpacity(
        target.getBoundingClientRect(),
        window.innerHeight,
        maxOpacity,
      );
      if (nextOpacity !== lastOpacity) {
        lastOpacity = nextOpacity;
        overlay.style.opacity = String(nextOpacity);
      }
    };

    const scheduleUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        update();
      });
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("pageshow", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleUpdate)
        : null;
    resizeObserver?.observe(target);
    resizeObserver?.observe(document.documentElement);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("pageshow", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      resizeObserver?.disconnect();
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [targetId, maxOpacity]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-[5] min-h-lvh ${DARK_BACKDROP_GRADIENT_CLASS} will-change-[opacity]`}
      style={{ opacity: 0 }}
    />
  );
}
