import Image from "next/image";
import Link from "next/link";
import { montserrat, yujiSyuku } from "./fonts/font";
import { HomeCarousel } from "@/common/components/ui/HomeCarousel";
import { HomeVideo } from "@/common/components/ui/HomeVideo";
import { ChristmasPyramidsSection } from "@/common/components/ui/ChristmasPyramidsSection";
import { ChristmasScrollBackdrop } from "@/common/components/ui/ChristmasScrollBackdrop";
import { RevealOnScroll } from "@/common/components/ui/RevealOnScroll";
import GoogleMaps from "@/common/components/ui/location/GoogleMaps";
import { Button } from "@/shadcn/components/button";
import {
  GLOVO_URL,
  HOME_SECTIONS,
  UBER_EATS_URL,
} from "@/common/utils/home-content";
import { Metadata } from "next";
import { homeJsonLd } from "@/lib/schema";
import JsonLd from "@/common/components/JsonLd";
import { MichiCta } from "@/common/components/MichiCta";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const [
    mottoSection,
    aboutSection,
    locationSection,
    menuSection,
    reservationsSection,
    deliverySection,
  ] = HOME_SECTIONS;
  const [mottoLead, mottoHighlight] = mottoSection.description.split(
    /(?=calidez granaína\.)/,
  );

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <ChristmasScrollBackdrop />
      <div className="flex flex-col gap-16 bg-transparent pb-20 md:gap-26">
        <div className="mt-12 flex flex-col gap-8 md:gap-10 lg:grid lg:min-h-[calc(100svh-10rem)] lg:grid-cols-2 lg:items-center lg:gap-20 xl:gap-28">
          <section
            aria-label="Bienvenida"
            className="relative flex flex-col items-center justify-center px-2 text-center"
          >
            <div
              aria-hidden="true"
              className="from-michi-sake/15 pointer-events-none absolute inset-0 -z-10 bg-radial from-0% via-transparent via-55% to-transparent"
            />

            <h1>
              <Image
                src="/logos/LOGO-VERT-WHITE.webp"
                alt="Michi Sushi"
                width={301}
                height={293}
                preload
                className="h-auto w-40 drop-shadow-[0_0_24px_rgba(240,152,72,0.25)] md:w-60 lg:w-56 xl:w-64"
              />
            </h1>

            <span
              aria-hidden="true"
              className="via-michi-sake mt-6 block h-px w-48 bg-linear-to-r from-transparent to-transparent md:w-64"
            />

            <p className="mt-6 max-w-md text-base text-balance text-zinc-300 drop-shadow-sm md:max-w-xl md:text-xl">
              Gastronomía japonesa y cultura de tapeo. Tu punto de encuentro en
              Granada.
            </p>

            <div className="pt-8">
              <MichiCta
                href="/reservation"
                label="Reserva tu mesa"
                variant="hero"
                arrow
              />
            </div>
          </section>

          <section
            aria-label="Carrusel principal"
            className="flex justify-center mb-10"
          >
            <HomeCarousel />
          </section>
        </div>

        <div className="flex flex-col gap-20 md:gap-20">
          <RevealOnScroll>
            <ChristmasPyramidsSection />
          </RevealOnScroll>

          <RevealOnScroll className="md:hidden">
            <section
              id="seccion-lema"
              aria-label="Lema del restaurante"
              className={`${yujiSyuku.variable} relative mx-auto my-2 flex w-full max-w-xl flex-col items-center px-3 py-4 text-center`}
            >
              <div
                aria-hidden="true"
                className="relative mb-5 flex w-full max-w-64 items-center justify-center gap-5"
              >
                <span className="to-michi-sake/55 h-px flex-1 bg-linear-to-r from-transparent" />
                <span className="relative isolate inline-flex items-center justify-center">
                  <span className="from-michi-sake/20 pointer-events-none absolute -inset-4 z-0 rounded-full bg-radial via-transparent to-transparent" />
                  <span className="font-kanji text-michi-sand/90 relative z-10 text-[3.5rem] leading-none font-normal drop-shadow-[0_2px_14px_rgba(240,152,72,0.28)] select-none">
                    道
                  </span>
                </span>
                <span className="to-michi-sake/55 h-px flex-1 bg-linear-to-l from-transparent" />
              </div>

              <blockquote className="font-motto text-balance text-[1.65rem] leading-[1.38] text-zinc-200 italic">
                {mottoLead}
                {mottoHighlight && (
                  <span className="text-michi-sand font-medium not-italic">
                    {mottoHighlight}
                  </span>
                )}
              </blockquote>

              <span
                aria-hidden="true"
                className="via-michi-sake/40 mt-6 block h-px w-20 bg-linear-to-r from-transparent to-transparent"
              />
            </section>
          </RevealOnScroll>

          <RevealOnScroll>
            <section
              id="seccion-sobre-nosotros"
              aria-label="Sobre nosotros"
              className="my-8 grid grid-cols-1 items-center gap-6 bg-transparent md:my-12 md:grid-cols-[1fr_auto] md:gap-12 lg:gap-16"
            >
              <div className="order-2 flex max-w-xl flex-col items-start gap-4 md:order-1">
                <h2
                  className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase md:text-5xl`}
                >
                  {aboutSection.title}
                </h2>
                <p className="text-base text-zinc-300 md:text-lg">
                  {aboutSection.description}
                </p>
                <Button asChild size="lg" className="group btn-michi-primary">
                  <Link href={aboutSection.actionHref || "/about"}>
                    {aboutSection.actionLabel}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </Button>
              </div>

              <div className="order-1 flex justify-center md:order-2 md:justify-end">
                {aboutSection.video ? (
                  <HomeVideo
                    src={aboutSection.video}
                    poster={
                      aboutSection.videoPoster ||
                      aboutSection.image ||
                      "/portada.jpg"
                    }
                    label={
                      aboutSection.videoLabel ||
                      aboutSection.imageAlt ||
                      "Sobre nosotros"
                    }
                    className="aspect-[3/4] w-full shadow-2xl md:w-[360px] lg:w-[400px]"
                  />
                ) : (
                  aboutSection.image && (
                    <div className="relative aspect-[3/4] w-full overflow-hidden md:w-[360px] lg:w-[400px]">
                      <Image
                        src={aboutSection.image}
                        alt={aboutSection.imageAlt || "Sobre nosotros"}
                        fill
                        className="object-cover transition-transform duration-700 ease-out"
                        sizes="(max-width: 768px) 100vw, 400px"
                      />
                    </div>
                  )
                )}
              </div>
            </section>
          </RevealOnScroll>

          <RevealOnScroll>
            <section
              id="seccion-ubicacion"
              aria-label="Ubicación de Michi Sushi"
              className="grid items-center gap-8 bg-transparent md:grid-cols-2"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden">
                <GoogleMaps zoom={13} />
              </div>

              <div className="flex flex-col items-start gap-4">
                <h2
                  className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase md:text-5xl`}
                >
                  {locationSection.title}
                </h2>
                <p className="text-base text-zinc-300 md:text-lg">
                  {locationSection.description}
                </p>
                <Button asChild size="lg" className="group btn-michi-primary">
                  <Link href={locationSection.actionHref || "/location"}>
                    {locationSection.actionLabel}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </Button>
              </div>
            </section>
          </RevealOnScroll>

          <RevealOnScroll>
            <section
              id="seccion-carta"
              aria-label="Carta de Michi Sushi"
              className="mt-8 grid grid-cols-1 items-center gap-6 bg-transparent md:grid-cols-[1fr_auto] md:gap-12 lg:gap-16"
            >
              <div className="order-2 flex max-w-xl flex-col items-start gap-4 md:order-1">
                <h2
                  className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase md:text-5xl`}
                >
                  {menuSection.title}
                </h2>
                <p className="text-base text-zinc-300 md:text-lg">
                  {menuSection.description}
                </p>
                <Button asChild size="lg" className="group btn-michi-primary">
                  <Link href={menuSection.actionHref || "/product"}>
                    {menuSection.actionLabel}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </Button>
              </div>

              <div className="order-1 flex justify-center md:order-2 md:justify-end">
                {menuSection.video ? (
                  <HomeVideo
                    src={menuSection.video}
                    poster={
                      menuSection.videoPoster ||
                      menuSection.image ||
                      "/portada.jpg"
                    }
                    label={
                      menuSection.videoLabel ||
                      menuSection.imageAlt ||
                      "Carta de sushi"
                    }
                    className="aspect-[3/4] w-full shadow-2xl md:w-[360px] lg:w-[400px]"
                  />
                ) : (
                  menuSection.image && (
                    <div className="relative aspect-[3/4] w-full overflow-hidden md:w-[360px] lg:w-[400px]">
                      <Image
                        src={menuSection.image}
                        alt={menuSection.imageAlt || "Carta de sushi"}
                        fill
                        className="object-cover transition-transform duration-700 ease-out"
                        sizes="(max-width: 768px) 100vw, 400px"
                      />
                    </div>
                  )
                )}
              </div>
            </section>
          </RevealOnScroll>

          <RevealOnScroll>
            <section
              id="seccion-reservas"
              aria-label="Reservas en Michi Sushi"
              className="mt-8 grid items-center gap-8 bg-transparent md:mt-12 md:grid-cols-2"
            >
              <div className="relative order-1 aspect-5/4 w-full overflow-hidden">
                {reservationsSection.image && (
                  <Image
                    src={reservationsSection.image}
                    alt={
                      reservationsSection.imageAlt || "Reservas en restaurante"
                    }
                    fill
                    className="object-cover object-top transition-transform duration-700 ease-out scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                )}
              </div>

              <div className="order-2 flex flex-col items-start gap-4">
                <h2
                  className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase md:text-5xl`}
                >
                  {reservationsSection.title}
                </h2>
                <p className="text-base text-zinc-300 md:text-lg">
                  {reservationsSection.description}
                </p>
                <Button asChild size="lg" className="group btn-michi-primary">
                  <Link href={reservationsSection.actionHref || "/reservation"}>
                    {reservationsSection.actionLabel}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </Button>
              </div>
            </section>
          </RevealOnScroll>

          <RevealOnScroll>
            <section
              id="seccion-pedido"
              aria-label="Pedir a domicilio en Uber Eats y Glovo"
              className="mt-8 grid items-center gap-8 bg-transparent md:mt-12 md:grid-cols-2"
            >
              <div className="order-2 flex flex-col items-start gap-4 md:order-1">
                <h2
                  className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase md:text-5xl`}
                >
                  {deliverySection.title}
                </h2>
                <p className="text-base text-zinc-300 md:text-lg">
                  {deliverySection.description}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={UBER_EATS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center transition-transform hover:cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Image
                      src="/logos/pedir_uber.webp"
                      alt="Pedir en Uber Eats"
                      width={1053}
                      height={466}
                      quality={90}
                      className="h-14 w-auto aspect-[1053/466]"
                      sizes="256px"
                    />
                    <span className="sr-only">
                      {" "}
                      (se abre en una pestaña nueva)
                    </span>
                  </a>
                  <a
                    href={GLOVO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center transition-transform hover:cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Image
                      src="/logos/pedir_glovo.webp"
                      alt="Pedir en Glovo"
                      width={1053}
                      height={527}
                      quality={90}
                      className="h-14 w-auto aspect-[2/1]"
                      sizes="256px"
                    />
                    <span className="sr-only">
                      {" "}
                      (se abre en una pestaña nueva)
                    </span>
                  </a>
                </div>
              </div>

              <div className="relative order-1 aspect-4/3 w-full overflow-hidden md:order-2">
                {deliverySection.image && (
                  <Image
                    src={deliverySection.image}
                    alt={
                      deliverySection.imageAlt ||
                      "Sushi de Michi para pedir a domicilio"
                    }
                    fill
                    className="object-cover transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                )}
              </div>
            </section>
          </RevealOnScroll>
        </div>
      </div>
    </>
  );
}
