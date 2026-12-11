import { NOT_FOUND_TITLE } from "@/lib/shared-metadata";

// Textos de la página de no encontrado (spec 014, RF-31).
export const NOT_FOUND_TEXT = {
  title: NOT_FOUND_TITLE,
  heading: "No hemos encontrado esta página",
  body: "Es posible que la dirección esté mal escrita o que la página ya no exista.",
  cta: "Ver la carta",
  ctaHref: "/product",
} as const;
