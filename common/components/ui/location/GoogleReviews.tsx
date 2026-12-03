"use client";

// Spec 004 T21 (RF-10, RF-11, RF-20, RF-21; RNF-6; plan §1 y §3.5) — Reseñas de
// Google cargadas desde el navegador tras pintar la página. No pinta nada (ni
// hueco ni marcador) mientras espera, si no hay datos o sin JavaScript; solo en
// `shown` monta la sección presentacional.

import ReviewsSection from "@/common/components/ui/location/ReviewsSection";
import { useReviewsVisit } from "@/common/hooks/use-reviews-visit";
import type { PlaceReviews } from "@/common/types/reviews.types";
import { buildReviewsView } from "@/common/utils/reviews-content";

export default function GoogleReviews({
  load,
}: {
  load?: () => Promise<PlaceReviews | null>;
}) {
  const visit = useReviewsVisit(load);
  if (visit.status !== "shown") return null;
  const view = buildReviewsView(visit.data);
  return view === null ? null : <ReviewsSection view={view} />;
}
