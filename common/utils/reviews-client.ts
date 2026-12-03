/**
 * Carga de las reseñas desde el navegador (spec 004: RF-9, RF-11; RNF-9; plan §3.5 y D1).
 *
 * Código de cliente: solo pide la ruta propia `GET /api/reviews` y comprueba la forma de
 * la respuesta. No importa el servicio de servidor, no guarda nada en el navegador ni
 * escribe en consola. El plazo de 12 s solo evita que una conexión colgada deje la visita
 * en espera; el plazo de 10 s de la petición a Google lo aplica el servidor.
 *
 * Cualquier cosa que no sea un 200 con un cuerpo válido (204, error, forma incorrecta,
 * fallo de red o plazo vencido) se resuelve como `null`, sin reintento.
 */

import type { PlaceReviews, Review } from "@/common/types/reviews.types";

export const REVIEWS_ENDPOINT = "/api/reviews";
export const CLIENT_TIMEOUT_MS = 12_000;

const MAX_REVIEWS = 5;

type UnknownRecord = Record<string, unknown>;

/** Marca de valor no válido dentro de la comprobación. */
const INVALID = Symbol("invalid");
type Checked<T> = T | typeof INVALID;

function asRecord(value: unknown): UnknownRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function nullableString(value: unknown): Checked<string | null> {
  if (value === null) return null;
  return typeof value === "string" ? value : INVALID;
}

function nullableHttpsUrl(value: unknown): Checked<string | null> {
  if (value === null) return null;
  return isHttpsUrl(value) ? value : INVALID;
}

function nullableNumber(value: unknown): Checked<number | null> {
  if (value === null) return null;
  return typeof value === "number" && Number.isFinite(value) ? value : INVALID;
}

function parseReview(value: unknown): Review | null {
  const r = asRecord(value);
  if (!r || typeof r.translated !== "boolean") return null;
  const review = {
    authorName: nullableString(r.authorName),
    authorUri: nullableHttpsUrl(r.authorUri),
    authorPhotoUri: nullableHttpsUrl(r.authorPhotoUri),
    rating: nullableNumber(r.rating),
    relativeTime: nullableString(r.relativeTime),
    text: nullableString(r.text),
    translated: r.translated,
    reviewUri: nullableHttpsUrl(r.reviewUri),
  };
  return Object.values(review).includes(INVALID) ? null : (review as Review);
}

/** Comprueba la forma exacta de `PlaceReviews` y devuelve solo sus campos, o `null`. */
export function parseReviewsPayload(body: unknown): PlaceReviews | null {
  const b = asRecord(body);
  if (!b) return null;
  const { rating, userRatingCount, googleMapsUri, reviews } = b;
  if (typeof rating !== "number" || !Number.isFinite(rating)) return null;
  if (typeof userRatingCount !== "number" || !Number.isInteger(userRatingCount)) return null;
  if (userRatingCount < 1) return null;
  if (!isHttpsUrl(googleMapsUri)) return null;
  if (!Array.isArray(reviews) || reviews.length > MAX_REVIEWS) return null;
  const parsed: Review[] = [];
  for (const item of reviews) {
    const review = parseReview(item);
    if (!review) return null;
    parsed.push(review);
  }
  return { rating, userRatingCount, googleMapsUri, reviews: parsed };
}

/** Una única petición a la ruta propia, sin credenciales ni caché, con plazo propio. */
export async function loadReviews(
  deps: { fetcher?: typeof fetch; timeoutMs?: number } = {},
): Promise<PlaceReviews | null> {
  const { fetcher = fetch, timeoutMs = CLIENT_TIMEOUT_MS } = deps;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetcher(REVIEWS_ENDPOINT, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });
    if (res.status !== 200) return null;
    const body: unknown = await res.json();
    return controller.signal.aborted ? null : parseReviewsPayload(body);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
