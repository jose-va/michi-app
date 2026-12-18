export const CHRISTMAS_SLIDE_WIDTH = 1080;
export const CHRISTMAS_SLIDE_HEIGHT = 1350;

export interface ChristmasPyramidSlide {
  id: "cover" | "small" | "medium" | "large";
  src: string;
  title: string;
  label: string;
  alt: string;
  pieces?: number;
  price?: string;
  servings?: string;
  summary?: string;
  itemsLead?: string;
  items?: readonly string[];
}

export const CHRISTMAS_PYRAMID_SLIDES: readonly ChristmasPyramidSlide[] = [
  {
    id: "cover",
    src: "/christmas/1_Portada navideña.webp",
    title: "Edición navideña gourmet",
    label: "Portada",
    alt: "Pirámide de sushi especial de Navidad cerrada con lazo rojo, edición navideña gourmet de Michi Sushi",
    summary:
      "Tres tamaños. Preparados al momento con nuestra mejor selección de sushi. Perfectos como entrante o para compartir en la cena de Nochebuena y Nochevieja.",
  },
  {
    id: "small",
    src: "/christmas/2_Pirámide pequeña.webp",
    title: "Pirámide pequeña",
    label: "Pequeña",
    alt: "Pirámide pequeña de Navidad con 16 piezas de sushi especiales por 34 euros",
    pieces: 16,
    price: "34 €",
    servings: "",
    items: [
      "4 nigiri salmón flameado",
      "4 uramaki sake goku",
      "4 uramaki ebi",
      "4 uramaki trópico",
    ],
  },
  {
    id: "medium",
    src: "/christmas/3_Pirámide mediana.webp",
    title: "Pirámide mediana",
    label: "Mediana",
    alt: "Pirámide mediana de Navidad con 40 piezas de sushi especiales por 62,50 euros",
    pieces: 40,
    price: "62,50 €",
    servings: "",
    items: [
      "4 nigiri salmón flameado",
      "4 katsu sakemaki",
      "4 katsu aguacate trufa",
      "4 sakemaki",
      "4 tekkamaki",
      "5 ebi daigo",
      "5 kazan",
      "5 maguro spicy",
      "5 michi maki",
    ],
  },
  {
    id: "large",
    src: "/christmas/4_Pirámide grande.webp",
    title: "Pirámide grande",
    label: "Grande",
    alt: "Pirámide grande de Navidad con 80 piezas de sushi especiales por 119,50 euros",
    pieces: 80,
    price: "119,50 €",
    servings: "",
    itemsLead: "Incluye todas las piezas de la mediana y 40 piezas más:",
    items: [
      "8 ebi assari",
      "8 sake goku",
      "8 tora",
      "8 ebi",
      "8 trópico",
    ],
  },
] as const;

export const CHRISTMAS_PYRAMID_PRODUCTS = CHRISTMAS_PYRAMID_SLIDES.filter(
  (slide): slide is ChristmasPyramidSlide & { pieces: number; price: string } =>
    slide.id !== "cover" &&
    typeof slide.pieces === "number" &&
    typeof slide.price === "string",
);

export function getChristmasSlide(index: number): ChristmasPyramidSlide {
  const safeIndex = Math.min(
    Math.max(0, Math.trunc(index)),
    CHRISTMAS_PYRAMID_SLIDES.length - 1,
  );
  return CHRISTMAS_PYRAMID_SLIDES[safeIndex];
}
