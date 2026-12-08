import Image from "next/image";
import { montserrat } from "@/app/fonts/font";
import CatLottie from "@/common/components/CatLottie";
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
    <section className="relative px-0 pt-0 pb-4 md:pb-10 lg:pb-28">
      <JsonLd data={aboutJsonLd} />
      <article
        lang="es"
        className={`${montserrat.className} relative mx-auto w-full max-w-prose overflow-hidden rounded-lg border border-white/20 bg-zinc-950/90 text-white shadow-2xl backdrop-blur-md`}
      >
        <div className="relative z-20 p-5 md:p-8">
          <header className="mb-4 flex items-center justify-between gap-4 border-b border-white/20 pb-4">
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
          <footer className="mt-4 border-t border-white/20 pt-4 text-center">
            <Image
              src={ABOUT_SIGNATURE_IMAGE_SRC}
              alt={ABOUT_SIGNATURE_IMAGE_ALT}
              width={ABOUT_SIGNATURE_IMAGE_WIDTH}
              height={ABOUT_SIGNATURE_IMAGE_HEIGHT}
              className="mx-auto h-auto w-36 aspect-[1264/385]"
            />
          </footer>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src={buildAboutImageUrl()}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 65ch, 100vw"
            className="object-cover object-top opacity-40 brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/60" />
        </div>
      </article>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 -bottom-12 z-10 hidden lg:block"
      >
        <CatLottie />
      </div>
    </section>
  );
}
