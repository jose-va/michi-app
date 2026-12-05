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

/** Título final de una página según la plantilla del layout raíz. */
export const withSiteName = (title: string) => TITLE_TEMPLATE.replace("%s", title);
