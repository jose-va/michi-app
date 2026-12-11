import type { Metadata } from "next";
import type { CategorySlug } from "@/common/mappers/category-route.mapper";

// Campos de Open Graph y Twitter comunes a todo el sitio. Next reemplaza (no
// fusiona) `openGraph` y `twitter` cuando una página los define, así que las
// páginas con metadatos propios los reutilizan para conservar la portada.
export const SITE_NAME = "Michi Sushi Granada";
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

// Texto alternativo de `public/portada.jpg` al compartir (og:image:alt y
// twitter:image:alt): describe la imagen, no repite la marca.
export const PORTADA_ALT =
  "Bandeja de rolls de sushi con tobiko y nigiris junto al cartel de Michi Café & Sushi Bar";

export const sharedOpenGraph = {
  siteName: SITE_NAME,
  images: [
    {
      url: "/portada.jpg",
      width: 1200,
      height: 630,
      alt: PORTADA_ALT,
    },
  ],
  locale: "es_ES",
  type: "website" as const,
};

export const sharedTwitter = {
  card: "summary_large_image" as const,
  images: [{ url: "/portada.jpg", alt: PORTADA_ALT }],
};

// Títulos y descripciones por ruta: los usan los metadatos de cada página y el
// JSON-LD de `lib/schema.ts`, para no duplicar literales.
export const HOME_TITLE = "Michi Sushi Granada | Sushi y tapeo japonés";
export const HOME_DESCRIPTION =
  "Sushi bar en Granada: nigiri sushi, maki rolls y tapeo japonés en C/ Gutierre Tibón. Reserva ya tu mesa online o pide a domicilio.";

export const LOCATION_TITLE = "Dónde estamos, horario y opiniones";
export const LOCATION_DESCRIPTION =
  "Michi Sushi en Granada: C/ Gutierre Tibón 8, 18011. Mira el horario, cómo llegar y las opiniones de nuestros clientes en Google. Reserva tu mesa online.";

export const PRODUCT_TITLE = "Carta de sushi con precios y alérgenos";
export const PRODUCT_DESCRIPTION =
  "¿Qué pedir en Michi Sushi? Carta completa con precios: rolls, nigiris, makis especiales y platos calientes.";

export const RESERVATION_TITLE = "Reservar mesa online";
export const RESERVATION_DESCRIPTION =
  "Reserva mesa en Michi Sushi, sushi bar en Granada: elige día, comensales y hora disponible online. ¿Sin hora libre? Escríbenos por WhatsApp.";

export const ABOUT_META_TITLE = "Sobre nosotros: el chef Milo Márquez";
export const ABOUT_META_DESCRIPTION =
  "Conoce a Milo Márquez, chef y creador de Michi: une técnica japonesa tradicional y sabores de ambos lados del Atlántico.";

// Página de no encontrado (spec 014, RF-31): título sin plantilla.
export const NOT_FOUND_TITLE = "Página no encontrada";

/** Título final de una página según la plantilla del layout raíz. */
export const withSiteName = (title: string) => TITLE_TEMPLATE.replace("%s", title);

// Rutas de categoría de la carta (spec 014, RF-26): título (sin plantilla) y
// meta descripción aprobados por slug.
export const CATEGORY_PAGE_META: Record<CategorySlug, { title: string; description: string }> = {
  featured: {
    title: "Destacados: los favoritos de la casa",
    description:
      "Los platos que más recomendamos en Michi Sushi Granada: sugerencias de la casa con precio y alérgenos. Reserva tu mesa online.",
  },
  starters: {
    title: "Entrantes: tartar, sogizukuri y más",
    description:
      "Entrantes calientes y fríos, tartar y sogizukuri en Michi Sushi Granada. Consulta precios y alérgenos y reserva tu mesa online.",
  },
  dishes: {
    title: "Platos calientes: arroz y fideos",
    description:
      "Raciones calientes de arroz y fideos y zuke don en Michi Sushi Granada. Consulta precios y alérgenos de cada plato.",
  },
  sushi: {
    title: "Sushi clásico: nigiri, gunkan y temaki",
    description:
      "Nigiri sushi, gunkan y temaki en Michi Sushi Granada: sushi clásico con precios y alérgenos. Reserva tu mesa online.",
  },
  "maki-rolls": {
    title: "Rolls y makis: uramaki, futomaki y más",
    description:
      "Hosomaki, uramaki, futomaki y katsumaki en Michi Sushi Granada. Consulta precios y alérgenos de cada roll.",
  },
  special: {
    title: "Makis especiales del chef",
    description:
      "Maki caliente y makis especiales creados por el chef de Michi Sushi Granada. Consulta precios y alérgenos.",
  },
  vegan: {
    title: "Sushi vegano y platos veganos",
    description:
      "Sushi y platos veganos en Granada, elaborados sin ingredientes de origen animal. Consulta precios y alérgenos en la carta de Michi Sushi.",
  },
  combos: {
    title: "Combinados de sushi para compartir",
    description:
      "Combinados de sushi para compartir en Michi Sushi Granada: selecciones variadas con precio y alérgenos. Reserva tu mesa online.",
  },
  desserts: {
    title: "Postres de la carta",
    description:
      "Pon el broche dulce a tu comida en Michi Sushi Granada con nuestra selección de postres. Consulta precios y alérgenos.",
  },
};

/**
 * Metadatos de una ruta de categoría (RF-25, RF-26): canónica y og:url salen
 * del slug de la tabla (minúsculas, sin consulta), nunca del segmento pedido;
 * `metadataBase` del layout raíz las hace absolutas.
 */
export function categoryPageMetadata(slug: CategorySlug): Metadata {
  const { title, description } = CATEGORY_PAGE_META[slug];
  const path = `/product/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...sharedOpenGraph,
      title: withSiteName(title),
      description,
      url: path,
    },
    twitter: {
      ...sharedTwitter,
      title: withSiteName(title),
      description,
    },
  };
}
