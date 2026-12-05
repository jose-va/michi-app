import Image from "next/image";
import ReviewAuthorAvatar from "@/common/components/ui/location/ReviewAuthorAvatar";
import { REVIEWS_TEXT } from "@/common/utils/reviews-content";
import type { ReviewsView } from "@/common/types/reviews.types";

// Spec 004 T20 — Sección presentacional pura a partir de `ReviewsView`
// (plan §4; RF-4, RF-7, RF-10, RF-13, RF-15, RF-17–RF-19; RNF-6–RNF-8).
// Velo bg-black/20 + backdrop-blur-md con borde completo y tarjetas internas
// actuales (RF-15); estrellas sin animar; sin h1 (RF-13). Completa: título
// «Reseñas más relevantes», valoración, logotipo (sin aviso de orden, por
// decisión del usuario del 2026-12-03), lista y enlace a la ficha;
// reducida: sin lista (RF-10). Sin resumen, fotos de reseña, portada
// ni «Datos de Google» (RF-5, RF-6). Logotipo propio de 16 px sin enlace ni
// foco (D12). Enlaces de autor y reseña sin subrayado (riesgo WCAG 1.4.1
// aceptado, RNF-7). Contraste objetivo 4,5:1 sobre el velo (RNF-7).

const LINK_CLASS =
  "rounded-sm no-underline transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-michi-aqua";

export default function ReviewsSection({ view }: { view: ReviewsView }) {
  const isFull = view.mode === "full";

  return (
    <section
      aria-labelledby="reviews-heading"
      className="mx-auto mb-6 flex w-full max-w-6xl flex-col gap-5 rounded-lg border border-white/10 bg-black/20 px-4 py-8 backdrop-blur-md md:mb-8 md:px-6"
    >
      <div className="flex flex-col gap-2">
        <h2
          id="reviews-heading"
          className="text-2xl font-bold text-white md:text-3xl"
        >
          {REVIEWS_TEXT.title}
        </h2>
        <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-white">
          <span>{view.ratingText}</span>
          <span
            role="img"
            aria-label={view.ratingLabel}
            className="inline-block"
          >
            <span aria-hidden="true">{"⭐".repeat(5)}</span>
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Image
            src="/logos/google-maps.svg"
            width={98}
            height={18}
            unoptimized
            alt={REVIEWS_TEXT.logoAlt}
            className="aspect-98/18 h-4 w-auto"
          />
        </div>
      </div>

      {isFull && view.reviews.length > 0 && (
        <ul className="flex flex-col gap-4">
          {view.reviews.map((review) => (
            <li
              key={review.key}
              className="flex flex-col gap-1 rounded-lg border border-white/10 bg-black/40 p-4"
            >
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold wrap-break-word text-white">
                {review.avatarUrl !== null && (
                  <ReviewAuthorAvatar
                    src={review.avatarUrl}
                    authorName={review.name}
                  />
                )}
                {review.authorHref !== null &&
                review.authorLinkLabel !== null ? (
                  <a
                    href={review.authorHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={review.authorLinkLabel}
                    className={`min-w-0 wrap-break-word text-white/90 hover:text-white ${LINK_CLASS}`}
                  >
                    {review.name}
                  </a>
                ) : (
                  <span className="min-w-0 wrap-break-word">{review.name}</span>
                )}
              </p>
              {(review.stars !== null || review.timeText !== null) && (
                <p className="flex flex-wrap items-center gap-2 text-sm text-zinc-300">
                  {review.stars !== null && review.starsLabel !== null && (
                    <span role="img" aria-label={review.starsLabel}>
                      <span aria-hidden="true">
                        {"★".repeat(review.stars)}
                        {"☆".repeat(Math.max(0, 5 - review.stars))}
                      </span>
                    </span>
                  )}
                  {review.timeText !== null &&
                    (review.timeHref !== null &&
                    review.timeLinkLabel !== null ? (
                      <a
                        href={review.timeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={review.timeLinkLabel}
                        className={LINK_CLASS}
                      >
                        {review.timeText}
                      </a>
                    ) : (
                      <span>{review.timeText}</span>
                    ))}
                </p>
              )}
              {review.text !== null && (
                <p className="text-sm wrap-break-word text-zinc-200">
                  {review.text}
                </p>
              )}
              {review.translated && (
                <p className="text-xs text-zinc-400">
                  {REVIEWS_TEXT.translated}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <a
        href={view.placeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-visible:outline-michi-aqua text-base font-semibold text-white/90 no-underline transition-colors hover:text-white hover:brightness-110 focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {REVIEWS_TEXT.placeLink}
        <span className="sr-only"> {REVIEWS_TEXT.newTab}</span>
      </a>
    </section>
  );
}
