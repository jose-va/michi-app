"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { montserrat } from "@/app/fonts/font";
import { Button } from "@/shadcn/components/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/shadcn/components/carousel";
import {
  CHRISTMAS_PYRAMID_PRODUCTS,
  CHRISTMAS_PYRAMID_SLIDES,
  CHRISTMAS_SLIDE_HEIGHT,
  CHRISTMAS_SLIDE_WIDTH,
  getChristmasSlide,
} from "@/common/utils/christmas-pyramids";
import { CHRISTMAS_SECTION_ID } from "@/common/utils/christmas-backdrop";
import { buildChristmasPyramidWhatsappUrl } from "@/common/utils/whatsapp-contact";

export function ChristmasPyramidsSection() {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(
    CHRISTMAS_PYRAMID_SLIDES.length > 1,
  );

  useEffect(() => {
    if (!api) return;
    const syncState = () => {
      setSelected(api.selectedScrollSnap());
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };
    api.on("select", syncState);
    api.on("reInit", syncState);
    return () => {
      api.off("select", syncState);
      api.off("reInit", syncState);
    };
  }, [api]);

  const activeSlide = getChristmasSlide(selected);
  const whatsappUrl =
    activeSlide.id === "cover"
      ? buildChristmasPyramidWhatsappUrl()
      : buildChristmasPyramidWhatsappUrl(
          activeSlide.title,
          activeSlide.pieces,
          activeSlide.price,
        );

  return (
    <section
      id={CHRISTMAS_SECTION_ID}
      aria-label="Pirámides de sushi especiales de Navidad"
      className="mt-6 mb-2 grid grid-cols-1 items-center gap-8 bg-transparent md:mt-6 md:mb-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16"
    >
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-2 md:mx-0 md:w-[380px] lg:w-[420px]">
        <div className="relative w-full">
          <Carousel
            className="w-full"
            opts={{ loop: false, align: "start" }}
            setApi={setApi}
            aria-label="Galería de pirámides de Navidad"
          >
            <CarouselContent>
              {CHRISTMAS_PYRAMID_SLIDES.map((slide) => (
                <CarouselItem key={slide.id}>
                  <div className="border-michi-gold/25 relative aspect-4/5 w-full overflow-hidden rounded-xl border shadow-2xl">
                    <Image
                      src={slide.src}
                      alt={slide.alt}
                      width={CHRISTMAS_SLIDE_WIDTH}
                      height={CHRISTMAS_SLIDE_HEIGHT}
                      quality={90}
                      sizes="(min-width: 1024px) 420px, (min-width: 768px) 380px, 100vw"
                      className="aspect-4/5 h-auto w-full object-cover select-none"
                      draggable={false}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium tracking-wider text-white backdrop-blur-sm"
          >
            {selected + 1} / {CHRISTMAS_PYRAMID_SLIDES.length}
          </span>

          {canScrollPrev && (
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              aria-label="Diapositiva anterior"
              className="absolute top-1/2 left-2.5 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:cursor-pointer hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
          )}

          {canScrollNext && (
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              aria-label="Siguiente diapositiva"
              className="absolute top-1/2 right-2.5 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:cursor-pointer hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>

        <div className="flex items-center">
          {CHRISTMAS_PYRAMID_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Ver ${slide.title}`}
              aria-current={index === selected ? "true" : undefined}
              className="group rounded-full p-2 hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  index === selected
                    ? "bg-michi-gold w-6"
                    : "w-1.5 bg-white/30 group-hover:bg-white/60"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="flex max-w-xl flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-michi-gold text-xs leading-none font-medium tracking-[0.25em] uppercase">
            Edición Navidad
          </p>

          <h2
            className={`${montserrat.className} text-4xl leading-[1.05] font-extrabold tracking-tight text-white uppercase md:text-5xl`}
          >
            Pack especial
          </h2>
        </div>

        {activeSlide.id === "cover" ? (
          <>
            <p className="text-base font-normal text-zinc-300 md:text-lg">
              {activeSlide.summary}
            </p>

            <div className="mt-1 flex w-full flex-col gap-2">
              {CHRISTMAS_PYRAMID_PRODUCTS.map((product, productIndex) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => api?.scrollTo(productIndex + 1)}
                  className="hover:border-michi-gold/50 flex w-full items-center justify-between rounded-lg border border-white/10 bg-black/35 px-4 py-3 text-left transition-colors hover:cursor-pointer hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                    <span className="text-base font-semibold text-white">
                      {product.title}
                    </span>
                    <span className="text-sm font-medium text-zinc-300">
                      {product.pieces} piezas especiales
                    </span>
                  </span>
                  <span className="text-michi-gold text-base font-semibold whitespace-nowrap">
                    {product.price}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="flex w-full flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-xl font-semibold text-white md:text-2xl">
                {activeSlide.title}
              </h3>
              <span className="text-michi-gold text-xl font-semibold">
                {activeSlide.price}
              </span>
            </div>

            <p className="text-michi-gold text-sm font-medium">
              {activeSlide.pieces} piezas de sushi especiales
              {activeSlide.servings ? ` · ${activeSlide.servings}` : ""}
            </p>

            {activeSlide.itemsLead && (
              <p className="text-sm font-medium text-zinc-200">
                {activeSlide.itemsLead}
              </p>
            )}

            {activeSlide.items && (
              <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm font-normal text-zinc-300 sm:grid-cols-2">
                {activeSlide.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-michi-gold mt-0.5 leading-tight"
                    >
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Button
          asChild
          size="lg"
          className="group btn-michi-primary btn-michi-gold mt-2"
        >
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Reservar por WhatsApp
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            />
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </Button>

        <p className="text-xs font-medium text-zinc-400">
          Reserve como mínimo con 24 horas de antelación.
        </p>
      </div>
    </section>
  );
}
