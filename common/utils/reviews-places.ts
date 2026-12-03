/**
 * Normalización pura de la respuesta de Place Details de Places API (New)
 * (spec 004: RF-2, RF-4, RF-9, RF-10, RF-12, RF-14, RF-19 y RNF-1; plan §3.2 y D8).
 *
 * Sin red ni entorno. Solo se copian los campos que necesita el navegador: se
 * descartan `name`, `id`, `location` y cualquier otro dato de Google.
 */

import type { PlaceReviews, Review } from "@/common/types/reviews.types";

const MAX_REVIEWS = 5;

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function nonBlank(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/** Idioma principal en minúsculas: "es-419" → "es". */
function primaryLanguage(code: unknown): string | null {
  if (typeof code !== "string") return null;
  const primary = code.split("-")[0].trim().toLowerCase();
  return primary === "" ? null : primary;
}

/** Solo URLs `https`; `//…` se completa con `https:`. Cualquier otra cosa → null. */
export function toHttpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const candidate = value.startsWith("//") ? `https:${value}` : value;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function normalizeReview(value: unknown): Review {
  const r = asRecord(value) ?? {};
  const textObj = asRecord(r.text);
  const originalObj = asRecord(r.originalText);
  const author = asRecord(r.authorAttribution);

  const shown =
    typeof textObj?.text === "string"
      ? textObj.text
      : typeof originalObj?.text === "string"
        ? originalObj.text
        : null;
  const text = nonBlank(shown);

  const shownLanguage = primaryLanguage(textObj?.languageCode);
  const originalLanguage = primaryLanguage(originalObj?.languageCode);
  const translated =
    text !== null &&
    shownLanguage !== null &&
    originalLanguage !== null &&
    shownLanguage !== originalLanguage;

  return {
    authorName: typeof author?.displayName === "string" ? author.displayName : null,
    authorUri: toHttpsUrl(author?.uri),
    authorPhotoUri: toHttpsUrl(author?.photoUri),
    rating: typeof r.rating === "number" && Number.isFinite(r.rating) ? r.rating : null,
    relativeTime: nonBlank(r.relativePublishTimeDescription),
    text,
    translated,
    reviewUri: toHttpsUrl(r.googleMapsUri),
  };
}

/**
 * `null` = petición fallida (sin nota o total válidos) o sin ficha https (RF-9, RF-12);
 * `"empty"` = total 0 (RF-10); si no, hasta 5 reseñas en el orden de Google (RF-4).
 */
export function normalizePlaceDetails(raw: unknown): PlaceReviews | "empty" | null {
  const place = asRecord(raw);
  if (!place) return null;

  const { rating, userRatingCount } = place;
  if (typeof rating !== "number" || !Number.isFinite(rating)) return null;
  if (
    typeof userRatingCount !== "number" ||
    !Number.isInteger(userRatingCount) ||
    userRatingCount < 0
  ) {
    return null;
  }
  if (userRatingCount === 0) return "empty";

  const googleMapsUri = toHttpsUrl(place.googleMapsUri);
  if (googleMapsUri === null) return null;

  const reviews = Array.isArray(place.reviews) ? place.reviews : [];
  return {
    rating,
    userRatingCount,
    googleMapsUri,
    reviews: reviews.slice(0, MAX_REVIEWS).map(normalizeReview),
  };
}
