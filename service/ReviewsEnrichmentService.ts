// Spec 004 — Servicio de reseñas de Google, SOLO SERVIDOR.
// La clave de servidor (variable de entorno sin prefijo público) nunca sale
// en logs ni al cliente. Contrato verificado contra Places API (New):
// GET https://places.googleapis.com/v1/places/{placeId} con cabeceras
// X-Goog-Api-Key y X-Goog-FieldMask obligatoria.
import type { PlaceReviews } from "@/common/types/reviews.types";
import { isIdentifiedBot } from "@/common/utils/reviews-bots";
import { normalizePlaceDetails } from "@/common/utils/reviews-places";

// ---------------------------------------------------------------------------
// Spec 004 (cambio del 2026-12-03), T16 — Servicio nuevo, solo servidor.
// Una única petición a Place Details por visita, plazo de 10 s, sin caché y
// sin `console.*` (RF-1, RF-2, RF-8, RF-9, RF-12, RF-14, RF-16; RNF-2, RNF-3,
// RNF-9, RNF-10; plan §3.1, D3, D4, D9).
// ---------------------------------------------------------------------------

/** Plazo de respuesta de Google (RF-9). */
export const PLACES_TIMEOUT_MS = 10_000;
/** Solo los datos pedidos (RF-14, RNF-3). */
export const PLACES_FIELD_MASK = "rating,userRatingCount,reviews,googleMapsUri";
/** Contenido en español (RF-1). */
export const PLACES_LANGUAGE = "es";

const PLACES_DETAILS_BASE_URL = "https://places.googleapis.com/v1/places/";

export type ReviewsConfig = { apiKey: string; placeId: string };

/** Clave e identificador de servidor recortados; si falta alguno → null (RF-12). */
export function readReviewsConfig(
  env: Record<string, string | undefined> = process.env,
): ReviewsConfig | null {
  const apiKey = env.GOOGLE_PLACES_SERVER_KEY?.trim() ?? "";
  const placeId = env.GOOGLE_PLACE_ID?.trim() ?? "";
  if (apiKey === "" || placeId === "") return null;
  return { apiKey, placeId };
}

/** Petición a Place Details (Places API New): clave en cabecera, nunca en la URL. */
export function buildPlaceDetailsRequest(
  placeId: string,
  apiKey: string,
): { url: string; init: RequestInit } {
  const url = `${PLACES_DETAILS_BASE_URL}${encodeURIComponent(placeId)}?languageCode=${PLACES_LANGUAGE}`;
  return {
    url,
    init: {
      method: "GET",
      cache: "no-store",
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": PLACES_FIELD_MASK,
      },
    },
  };
}

/**
 * Una sola llamada a Google con plazo (D4). `null` = fallo, plazo, abort entrante
 * o sin ficha; `"empty"` = total 0. Nunca reintenta ni registra nada.
 */
export async function fetchPlaceReviews(deps: {
  placeId: string;
  apiKey: string;
  fetcher: typeof fetch;
  signal?: AbortSignal;
  timeoutMs?: number;
  createController?: () => AbortController;
  setTimer?: typeof setTimeout;
  clearTimer?: typeof clearTimeout;
}): Promise<PlaceReviews | "empty" | null> {
  const {
    placeId,
    apiKey,
    fetcher,
    signal: incoming,
    timeoutMs = PLACES_TIMEOUT_MS,
    createController = () => new AbortController(),
    setTimer = setTimeout,
    clearTimer = clearTimeout,
  } = deps;

  const deadline = createController();
  // El plazo empieza al lanzar la petición.
  const timer = setTimer(() => deadline.abort(), timeoutMs);
  const signal = incoming
    ? AbortSignal.any([deadline.signal, incoming])
    : deadline.signal;
  const { url, init } = buildPlaceDetailsRequest(placeId, apiKey);

  try {
    const response = await fetcher(url, { ...init, signal });
    if (signal.aborted || !response.ok) return null; // 403, 429, 5xx, plazo
    const raw: unknown = await response.json();
    if (signal.aborted) return null; // respuesta tardía descartada (RF-9)
    return normalizePlaceDetails(raw);
  } catch {
    return null; // red, JSON roto, abort
  } finally {
    clearTimer(timer);
  }
}

export type ReviewsResult = { status: 200; body: PlaceReviews } | { status: 204 };

/** Robots → configuración → Google → 200/204 (plan §3.1). Sin caché (D3). */
export async function handleReviewsRequest(deps: {
  userAgent: string | null;
  config: ReviewsConfig | null;
  fetcher: typeof fetch;
  signal?: AbortSignal;
}): Promise<ReviewsResult> {
  if (isIdentifiedBot(deps.userAgent)) return { status: 204 }; // RF-16
  if (deps.config === null) return { status: 204 }; // RF-12

  let outcome: PlaceReviews | "empty" | null;
  try {
    outcome = await fetchPlaceReviews({
      placeId: deps.config.placeId,
      apiKey: deps.config.apiKey,
      fetcher: deps.fetcher,
      signal: deps.signal,
    });
  } catch {
    return { status: 204 };
  }
  // Fallo, plazo, total 0 o sin ficha → 204 (RF-9, RF-10, RF-12, D9).
  if (outcome === null || outcome === "empty") return { status: 204 };
  return { status: 200, body: outcome };
}

/** Cabecera común de 200 y 204: nada se guarda en ninguna capa (RF-8, D3). */
const REVIEWS_NO_STORE = { "Cache-Control": "no-store, max-age=0" } as const;

/** 200 con JSON o 204 sin cuerpo, siempre con `no-store` (T17, plan §3.1). */
export function reviewsResponse(result: ReviewsResult): Response {
  return result.status === 200
    ? Response.json(result.body, { headers: REVIEWS_NO_STORE })
    : new Response(null, { status: 204, headers: REVIEWS_NO_STORE });
}
