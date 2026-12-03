"use client";

// Spec 004 T21 (RF-11, RF-20; plan §3.5, D6, D7) — Hook fino sobre
// `createVisitController`: toda la lógica de la visita vive en
// `common/utils/reviews-visit.ts`; aquí solo se conecta con React y con el
// entorno real del navegador.

import { useEffect, useReducer, useState } from "react";

import type { PlaceReviews, VisitState } from "@/common/types/reviews.types";
import { loadReviews } from "@/common/utils/reviews-client";
import {
  INITIAL_VISIT,
  createVisitController,
  visitReducer,
  type VisitEnv,
} from "@/common/utils/reviews-visit";

/** Entorno real: temporizadores del navegador, `pagehide` y activación de un prerender. */
export const browserVisitEnv: VisitEnv = {
  // Envoltorios: llamar a `window.setTimeout` como método de otro objeto lanza «Illegal invocation».
  setTimeout: ((handler: () => void, ms?: number) =>
    globalThis.setTimeout(handler, ms)) as typeof setTimeout,
  clearTimeout: ((id?: ReturnType<typeof setTimeout>) =>
    globalThis.clearTimeout(id)) as typeof clearTimeout,
  addPageHide(listener) {
    window.addEventListener("pagehide", listener);
    return () => window.removeEventListener("pagehide", listener);
  },
  whenActivated(run) {
    // Donde no existe `document.prerendering`, la página cuenta como activada.
    if ((document as { prerendering?: boolean }).prerendering !== true) {
      run();
      return () => {};
    }
    const onActivate = () => {
      document.removeEventListener("prerenderingchange", onActivate);
      run();
    };
    document.addEventListener("prerenderingchange", onActivate);
    return () => document.removeEventListener("prerenderingchange", onActivate);
  },
};

export function useReviewsVisit(
  load: () => Promise<PlaceReviews | null> = loadReviews,
  env: VisitEnv = browserVisitEnv,
): VisitState {
  const [state, dispatch] = useReducer(visitReducer, INITIAL_VISIT);
  // Un controlador por montaje (= una visita, D6); `load` y `env` se fijan al montar.
  const [controller] = useState(() => createVisitController({ env, load, dispatch }));
  useEffect(() => controller.attach(), [controller]);
  return state;
}
