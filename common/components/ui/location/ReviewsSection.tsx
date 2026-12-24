import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ReviewAuthorAvatar from "@/common/components/ui/location/ReviewAuthorAvatar";
import { REVIEWS_TEXT } from "@/common/utils/reviews-content";
import type { ReviewsView } from "@/common/types/reviews.types";

// Spec 004 T20 — Sección presentacional pura a partir de `ReviewsView`
// (plan §4; RF-4, RF-7, RF-10, RF-13, RF-15, RF-17–RF-19; RNF-6–RNF-8).
// Velo oscuro editorial bg-zinc-950/60 + backdrop-blur-md con borde completo y
// tarjetas en rejilla responsiva (dos columnas en escritorio; la primera abarca
// ambas si el total es impar); estrellas sin animar; sin h1 (RF-13). Completa:
// título «Reseñas más relevantes», valoración, logotipo (sin aviso de orden, por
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
      className="animate-location-reviews mx-auto mb-8 flex w-full max-w-6xl flex-col gap-6 rounded-2xl border border-white/10 bg-zinc-950/60 px-5 py-8 shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md motion-reduce:animate-none md:mb-12 md:px-8 md:py-10"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h2
            id="reviews-heading"
            className="text-xl font-bold tracking-tight text-balance text-white uppercase md:text-3xl"
          >
            {REVIEWS_TEXT.title}
          </h2>
          <p className="flex flex-wrap items-center gap-2.5 text-lg font-semibold tabular-nums text-white">
            <span>{view.ratingText}</span>
            <span
              role="img"
              aria-label={view.ratingLabel}
              className="inline-flex tracking-wider text-michi-sake"
            >
              <span aria-hidden="true">{"★".repeat(5)}</span>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <Image
            src="/logos/google-maps-logo.svg"
            width={192}
            height={192}
            unoptimized
            alt=""
            aria-hidden="true"
            className="size-4 shrink-0"
          />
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
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {view.reviews.map((review, index) => {
            const isLead = view.reviews.length % 2 === 1 && index === 0;
            return (
              <li
                key={review.key}
                className={`animate-fade-in-up flex flex-col gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-5 motion-reduce:animate-none${isLead ? " md:col-span-2" : ""}`}
                style={{
                  animationDelay: `${index * 70}ms`,
                  animationFillMode: "both",
                }}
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
                      <span
                        role="img"
                        aria-label={review.starsLabel}
                        className="tracking-wider text-michi-sake"
                      >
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
                  <p className="text-sm leading-relaxed text-pretty wrap-break-word text-zinc-200">
                    {review.text}
                  </p>
                )}
                {review.translated && (
                  <p className="text-xs text-zinc-400">
                    {REVIEWS_TEXT.translated}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <a
        href={view.placeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex w-fit items-center gap-1.5 rounded-sm text-base font-semibold text-white/90 no-underline transition-colors hover:text-michi-aqua focus-visible:text-michi-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-michi-aqua"
      >
        {REVIEWS_TEXT.placeLink}
        <ArrowRight
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none"
        />
        <span className="sr-only"> {REVIEWS_TEXT.newTab}</span>
      </a>
    </section>
  );
}
