// Spec 004 — Lógica pura de contenido de reseñas (sin UI ni red).
// T18: textos literales, formato y modelo de vista (RF-4, RF-7, RF-10,
// RF-12, RF-17, RF-18, RF-19, RNF-1, RNF-8; plan §3.4).
import type {
  PlaceReviews,
  Review,
  ReviewsView,
  ReviewView,
} from "@/common/types/reviews.types";

export const MAX_REVIEW_CHARS = 300;

const ELLIPSIS = "…";

// Formato literal «4,6 (123 reseñas)» con coma decimal (RF-4).
export function formatRating(rating: number, count: number): string {
  const withComma = rating.toFixed(1).replace(".", ",");
  return `${withComma} (${count} reseñas)`;
}

// Recorta a 300 caracteres con puntos suspensivos, sin expandible
// (RNF-8). Los textos de terceros se muestran tal cual (RNF-1).
export function trimReviewText(
  text: string,
  maxChars: number = MAX_REVIEW_CHARS,
): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trimEnd()}${ELLIPSIS}`;
}

// ---------------------------------------------------------------------------
// T18 (plan §3.4): textos literales y modelo de vista de la sección.

export const REVIEWS_TEXT = {
  // Título y retirada del aviso de orden: decisión del usuario (2026-12-03).
  title: "Reseñas más relevantes",
  placeLink: "Ver reseñas en Google Maps",
  mapsLink: "Ver en Google Maps",
  translated: "Traducida por Google",
  anonymous: "Autor de Google",
  logoAlt: "Google Maps",
  newTab: "(se abre en una pestaña nueva)",
} as const;

function withComma(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

// Etiqueta accesible de las 5 estrellas globales (RF-4).
export function ratingLabel(rating: number): string {
  return `Valoración: ${withComma(rating)} de 5 estrellas`;
}

// Nombre tal como lo devuelve Google o «Autor de Google» (RF-17).
export function displayName(raw: string | null): string {
  const name = (raw ?? "").trim();
  return name === "" ? REVIEWS_TEXT.anonymous : name;
}

// Estrellas de una reseña: solo enteros de 1 a 5; si no, se omiten.
export function validStars(rating: number | null): number | null {
  return typeof rating === "number" &&
    Number.isInteger(rating) &&
    rating >= 1 &&
    rating <= 5
    ? rating
    : null;
}

export function starsLabel(stars: number): string {
  return `${stars} de 5 estrellas`;
}

// Nombres accesibles literales de RF-17 y RF-18.
export function authorLinkLabel(name: string): string {
  return `${name}, perfil en Google Maps ${REVIEWS_TEXT.newTab}`;
}

export function reviewLinkLabel(relativeTime: string, name: string): string {
  return `${relativeTime}, reseña de ${name} en Google Maps ${REVIEWS_TEXT.newTab}`;
}

export function mapsLinkLabel(name: string): string {
  return `${REVIEWS_TEXT.mapsLink}, reseña de ${name} ${REVIEWS_TEXT.newTab}`;
}

function buildReviewItem(review: Review, index: number): ReviewView {
  const name = displayName(review.authorName);
  const stars = validStars(review.rating);
  const text = review.text ? trimReviewText(review.text) : null;
  const timeHref = review.reviewUri;
  const timeLinkLabel =
    timeHref === null
      ? null
      : review.relativeTime !== null
        ? reviewLinkLabel(review.relativeTime, name)
        : mapsLinkLabel(name);
  return {
    key: `${index}-${name}`,
    name,
    avatarUrl: review.authorPhotoUri,
    authorHref: review.authorUri,
    authorLinkLabel: review.authorUri ? authorLinkLabel(name) : null,
    stars,
    starsLabel: stars === null ? null : starsLabel(stars),
    timeText:
      review.relativeTime ?? (timeHref !== null ? REVIEWS_TEXT.mapsLink : null),
    timeHref,
    timeLinkLabel,
    text,
    translated: review.translated && text !== null,
  };
}

// Modelo de vista: null (sin sección), reducida (total ≥ 1 y cero
// reseñas) o completa (RF-4, RF-10, RF-12). Orden de Google, sin reordenar.
export function buildReviewsView(data: PlaceReviews): ReviewsView | null {
  if (!(data.userRatingCount >= 1) || !data.googleMapsUri) return null;
  const mode = data.reviews.length > 0 ? "full" : "reduced";
  return {
    mode,
    ratingText: formatRating(data.rating, data.userRatingCount),
    ratingLabel: ratingLabel(data.rating),
    reviews: data.reviews.slice(0, 5).map(buildReviewItem),
    placeUrl: data.googleMapsUri,
  };
}
