/**
 * Fases de RevealOnScroll:
 * - initial: HTML servido / sin JS / antes de observar → visible.
 * - static: al montar ya estaba (aunque sea en parte) en el viewport → visible, sin animar.
 * - hidden: al montar estaba fuera de pantalla → oculta hasta entrar.
 * - revealed: entró por scroll → animada una sola vez.
 */
export type RevealPhase = "initial" | "static" | "hidden" | "revealed";

export interface RevealEntry {
  isIntersecting: boolean;
  intersectionRatio: number;
}

export const REVEAL_THRESHOLD = 0.15;

/** Umbrales del observer: 0 para la decisión inicial y 0.15 para revelar. */
export const REVEAL_OBSERVER_THRESHOLDS = [0, REVEAL_THRESHOLD];

export function resolveRevealPhase(phase: RevealPhase, entry: RevealEntry): RevealPhase {
  if (phase === "initial") return entry.isIntersecting ? "static" : "hidden";
  if (phase === "hidden") {
    return entry.isIntersecting && entry.intersectionRatio >= REVEAL_THRESHOLD
      ? "revealed"
      : "hidden";
  }
  return phase;
}

export function isSettledRevealPhase(phase: RevealPhase): boolean {
  return phase === "static" || phase === "revealed";
}

export function getRevealClasses(phase: RevealPhase): string {
  switch (phase) {
    case "hidden":
      // Sin transición: se oculta al instante (está fuera de pantalla).
      // Con movimiento reducido no hay desplazamiento, solo fundido.
      return "opacity-0 translate-y-8 motion-reduce:translate-y-0";
    case "revealed":
      return "transition-all duration-700 ease-out opacity-100 translate-y-0";
    default:
      return "";
  }
}
