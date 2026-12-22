import Image from "next/image";
import { montserrat } from "@/app/fonts/font";
import ResponsiveCatLottie from "@/common/components/ResponsiveCatLottie";
import PageDarkBackdrop from "@/common/components/ui/PageDarkBackdrop";
import {
  ABOUT_KANJI,
  ABOUT_SIGNATURE_IMAGE_ALT,
  ABOUT_SIGNATURE_IMAGE_HEIGHT,
  ABOUT_SIGNATURE_IMAGE_SRC,
  ABOUT_SIGNATURE_IMAGE_WIDTH,
  ABOUT_TITLE,
  buildAboutImageUrl,
  getAboutParagraphs,
} from "@/common/utils/about-content";
import JsonLd from "@/common/components/JsonLd";
import { aboutJsonLd } from "@/lib/schema";
import {
  ABOUT_META_DESCRIPTION,
  ABOUT_META_TITLE,
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";

// openGraph y twitter reemplazan los del layout: se repiten sus datos comunes.
export const metadata: Metadata = {
  title: ABOUT_META_TITLE,
  description: ABOUT_META_DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: {
    ...sharedOpenGraph,
    title: withSiteName(ABOUT_META_TITLE),
    description: ABOUT_META_DESCRIPTION,
    url: "/about",
  },
  twitter: {
    ...sharedTwitter,
    title: withSiteName(ABOUT_META_TITLE),
    description: ABOUT_META_DESCRIPTION,
  },
};

const ABOUT_PARAGRAPH_STAGGER_MS = 120;

export default function AboutPage() {
  return (
    <section className="relative pt-2 md:overflow-x-clip pb-8 md:pt-6 md:pb-28 lg:flex lg:min-h-[calc(100svh-9rem)] lg:items-center lg:pb-32">
      <PageDarkBackdrop />
      <JsonLd data={aboutJsonLd} />
      <article
        lang="es"
        className={`${montserrat.className} relative mx-auto w-full max-w-prose text-white`}
      >
        {/* Foto detrás del texto, sin marco: bordes fundidos con el velo de la página. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-6 z-0 mask-x-from-60% mask-y-from-80% md:-inset-x-8 md:-inset-y-10 md:mask-x-from-75% lg:-inset-x-16"
        >
          <div className="absolute inset-0 bg-zinc-950/60" />
          <div className="animate-photo-reveal absolute inset-0 motion-reduce:animate-none">
            <Image
              src={buildAboutImageUrl()}
              alt=""
              fill
              preload
              sizes="(min-width: 1024px) 800px, (min-width: 768px) 720px, 100vw"
              className="object-cover object-top opacity-40 brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/60" />
          </div>
        </div>
        <div className="relative z-20 px-1 py-6 md:px-8 md:py-10">
          <header className="flex items-center justify-between gap-4 pb-4">
            <h1
              className="font-editorial text-lg font-semibold tracking-widest uppercase md:text-2xl"
            >
              {ABOUT_TITLE}
            </h1>
            <span
              aria-hidden="true"
              className="font-editorial shadow-4xl text-2xl md:text-4xl"
            >
              {ABOUT_KANJI}
            </span>
          </header>
          <span
            aria-hidden="true"
            className="via-michi-sake/45 mb-5 block h-px w-full bg-linear-to-r from-transparent to-transparent"
          />
          <div className="flex flex-col gap-4">
            {getAboutParagraphs().map((paragraph, paragraphIndex) => (
              <p
                key={paragraph}
                className="animate-fade-in text-justify text-sm leading-relaxed hyphens-auto text-zinc-100 opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 md:text-base"
                style={{
                  animationDelay: `${paragraphIndex * ABOUT_PARAGRAPH_STAGGER_MS}ms`,
                  animationFillMode: "both",
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>
          <span
            aria-hidden="true"
            className="via-michi-sake/45 mt-5 block h-px w-full bg-linear-to-r from-transparent to-transparent"
          />
          <footer className="pt-4 text-center">
            <Image
              src={ABOUT_SIGNATURE_IMAGE_SRC}
              alt={ABOUT_SIGNATURE_IMAGE_ALT}
              width={ABOUT_SIGNATURE_IMAGE_WIDTH}
              height={ABOUT_SIGNATURE_IMAGE_HEIGHT}
              className="mx-auto h-auto w-36 aspect-[1264/385]"
            />
          </footer>
        </div>
      </article>
      <ResponsiveCatLottie className="pointer-events-none absolute right-4 -bottom-12 z-10" />
    </section>
  );
}
