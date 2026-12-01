import type { Hours } from "@/common/types/hour.types";

// Horas vacías: fuera del paso 2, sin día o comensales, o si el backend
// falla o tarda más de 5 s («No hay horas disponibles»).
export const EMPTY_HOURS: Hours = { insideHours: [], outsideHours: [] };

// Solo se piden horas en el paso 2 con día y comensales.
export function shouldRequestHours(params: {
  step?: string;
  date?: string;
  guests?: string;
}): boolean {
  return params.step === "2" && Boolean(params.date) && Boolean(params.guests);
}

// Clave del `<Suspense>` de las horas: al cambiar día o comensales se
// reinicia el límite y vuelve el skeleton (nunca se ven horas antiguas).
export function getHoursKey(
  date: string | null | undefined,
  guests: string | null | undefined,
): string {
  return `${date ?? ""}-${guests ?? ""}`;
}

export type LoadedHoursState = {
  promise: Promise<Hours>;
  hours: Hours;
} | null;

// Horas resueltas de la promesa actual, o `null` mientras se cargan (el
// estado guardado de una promesa anterior no cuenta).
export function getLoadedHours(
  state: LoadedHoursState,
  current: Promise<Hours>,
): Hours | null {
  return state !== null && state.promise === current ? state.hours : null;
}
