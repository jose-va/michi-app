// Campos de Open Graph y Twitter comunes a todo el sitio. Next reemplaza (no
// fusiona) `openGraph` y `twitter` cuando una página los define, así que las
// páginas con metadatos propios los reutilizan para conservar la portada.
export const SITE_NAME = "Michi Sushi Granada";
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const sharedOpenGraph = {
  siteName: SITE_NAME,
  images: [
    {
      url: "/portada.jpg",
      width: 1200,
      height: 630,
      alt: SITE_NAME,
    },
  ],
  locale: "es_ES",
  type: "website" as const,
};

export const sharedTwitter = {
  card: "summary_large_image" as const,
  images: ["/portada.jpg"],
};

/** Título final de una página según la plantilla del layout raíz. */
export const withSiteName = (title: string) => TITLE_TEMPLATE.replace("%s", title);
