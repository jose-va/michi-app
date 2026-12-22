"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  REVEAL_OBSERVER_THRESHOLDS,
  getRevealClasses,
  isSettledRevealPhase,
  resolveRevealPhase,
  type RevealPhase,
} from "@/common/utils/reveal-on-scroll";

const RevealPhaseContext = createContext<RevealPhase>("initial");

export function useRevealPhase(): RevealPhase {
  return useContext(RevealPhaseContext);
}

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
}

export function RevealOnScroll({ children, className = "" }: RevealOnScrollProps) {
  // Visible por defecto: sin JS, con JS fallido o antes de hidratar se ve el contenido.
  const [phase, setPhase] = useState<RevealPhase>("initial");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    let current: RevealPhase = "initial";
    const observer = new IntersectionObserver(
      ([entry]) => {
        const next = resolveRevealPhase(current, entry);
        if (next !== current) {
          current = next;
          setPhase(next);
        }
        if (isSettledRevealPhase(next)) observer.disconnect();
      },
      { threshold: REVEAL_OBSERVER_THRESHOLDS }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const classes = [getRevealClasses(phase), className].filter(Boolean).join(" ");

  return (
    <div ref={ref} className={classes || undefined}>
      <RevealPhaseContext.Provider value={phase}>
        {children}
      </RevealPhaseContext.Provider>
    </div>
  );
}
