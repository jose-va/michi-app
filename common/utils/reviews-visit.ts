/**
 * Estados de la visita a `/location` (spec 004: RF-9, RF-11, RF-20; RNF-9, RNF-10;
 * plan §3.5, D6 y D7). Sin React: el hook `useReviewsVisit` solo conecta estas piezas.
 *
 * Reductor:
 * - `idle` + `start` → `pending`: la visita lanza su única petición.
 * - `pending` + `loaded`: con datos → `shown`; sin datos → `hidden` (sin reintento, RF-9).
 * - `pending` + `leave` → `hidden`: el resultado de una visita abandonada se descarta (RF-20).
 * - Cualquier otro par deja el estado tal cual (mismo objeto).
 *
 * Controlador (cuerpo del efecto): una carga por instancia; tolera la doble ejecución de
 * `StrictMode` (la salida se aplaza un turno y la reconexión la anula); `pagehide` cuenta como
 * salida para que la restauración del documento muestre lo mismo que al salir; en un prerender
 * del navegador espera a la activación. Visita = montaje del componente (D6): volver atrás
 * dentro de la app monta de nuevo y es una visita nueva.
 */

import type { PlaceReviews, VisitEvent, VisitState } from "@/common/types/reviews.types";

export const INITIAL_VISIT: VisitState = { status: "idle" };

const HIDDEN: VisitState = { status: "hidden" };

export function visitReducer(state: VisitState, event: VisitEvent): VisitState {
  if (state.status === "idle") return event.type === "start" ? { status: "pending" } : state;
  if (state.status !== "pending") return state;
  if (event.type === "leave") return HIDDEN;
  if (event.type === "loaded") {
    return event.data !== null ? { status: "shown", data: event.data } : HIDDEN;
  }
  return state;
}

export interface VisitEnv {
  setTimeout: typeof setTimeout;
  clearTimeout: typeof clearTimeout;
  /** Suscribe a `pagehide`; devuelve la baja. */
  addPageHide(listener: () => void): () => void;
  /** Ejecuta `run` ya o, en un prerender, al activarse; devuelve la cancelación. */
  whenActivated(run: () => void): () => void;
}

export function createVisitController(deps: {
  env: VisitEnv;
  load: () => Promise<PlaceReviews | null>;
  dispatch: (event: VisitEvent) => void;
}): { attach(): () => void } {
  const { env, load, dispatch } = deps;
  let started = false;
  let pendingLeave: ReturnType<typeof setTimeout> | null = null;
  let cancelActivation: (() => void) | null = null;

  const leave = () => {
    cancelActivation?.();
    cancelActivation = null;
    dispatch({ type: "leave" });
  };

  return {
    attach() {
      if (pendingLeave !== null) {
        // Reejecución de StrictMode: la salida aplazada no llega a producirse.
        env.clearTimeout(pendingLeave);
        pendingLeave = null;
      } else if (!started) {
        started = true;
        dispatch({ type: "start" });
        cancelActivation = env.whenActivated(() => {
          cancelActivation = null;
          load().then(
            (data) => dispatch({ type: "loaded", data }),
            () => dispatch({ type: "loaded", data: null }),
          );
        });
      }
      const removePageHide = env.addPageHide(leave);
      return () => {
        removePageHide();
        pendingLeave = env.setTimeout(() => {
          pendingLeave = null;
          leave();
        }, 0);
      };
    },
  };
}
