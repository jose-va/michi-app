/** Datos de reseñas que llegan al navegador (spec 004, RF-2). */
export interface PlaceReviews {
  /** Número finito. */
  rating: number;
  /** Entero ≥ 1 (con 0 la ruta responde 204). */
  userRatingCount: number;
  /** Ficha del local en https (sin ella la ruta responde 204, RF-12). */
  googleMapsUri: string;
  /** De 0 a 5, en el orden de Google. */
  reviews: Review[];
}

export interface Review {
  authorName: string | null;
  /** https o null. */
  authorUri: string | null;
  /** https o null. */
  authorPhotoUri: string | null;
  rating: number | null;
  relativeTime: string | null;
  /** null si está vacío o solo tiene blancos. */
  text: string | null;
  translated: boolean;
  /** https o null. */
  reviewUri: string | null;
}

export type VisitState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "shown"; data: PlaceReviews }
  | { status: "hidden" };

export type VisitEvent =
  | { type: "start" }
  | { type: "loaded"; data: PlaceReviews | null }
  | { type: "leave" };

export interface ReviewsView {
  /** RF-4 (completa) / RF-10 (reducida). */
  mode: "full" | "reduced";
  ratingText: string;
  ratingLabel: string;
  /** Vacío en "reduced". */
  reviews: ReviewView[];
  /** Destino de «Ver reseñas en Google Maps». */
  placeUrl: string;
}

export interface ReviewView {
  key: string;
  name: string;
  avatarUrl: string | null;
  authorHref: string | null;
  authorLinkLabel: string | null;
  stars: number | null;
  starsLabel: string | null;
  timeText: string | null;
  timeHref: string | null;
  timeLinkLabel: string | null;
  /** Ya recortado a 300 caracteres. */
  text: string | null;
  translated: boolean;
}
