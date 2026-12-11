import {
  FOOTER_CONTACT,
  FOOTER_SECTIONS,
} from "@/common/components/layout/footer-links";
import {
  CATEGORY_ROUTES,
  type CategorySlug,
} from "@/common/mappers/category-route.mapper";
import { buildAboutImageUrl } from "@/common/utils/about-content";
import { MICHI_DIRECTIONS_URL, MICHI_LOCATION } from "@/common/utils/location";
import {
  ABOUT_META_DESCRIPTION,
  ABOUT_META_TITLE,
  CATEGORY_PAGE_META,
  HOME_DESCRIPTION,
  HOME_TITLE,
  LOCATION_DESCRIPTION,
  LOCATION_TITLE,
  PRODUCT_DESCRIPTION,
  PRODUCT_TITLE,
  RESERVATION_DESCRIPTION,
  RESERVATION_TITLE,
  SITE_NAME,
  withSiteName,
} from "@/lib/shared-metadata";

// Datos estructurados Schema.org (JSON-LD) por ruta, con @id absolutos. Sin
// AggregateRating/Review (spec 004) ni OrderAction (futura página de pedidos).
const ORIGIN = "https://michisushigranada.es";
const RESTAURANT_ID = `${ORIGIN}/#restaurant`;
const WEBSITE_ID = `${ORIGIN}/#website`;
const MILO_ID = `${ORIGIN}/about#milo-marquez`;
const MENU_ID = `${ORIGIN}/product#menu`;

const contactValue = (icon: string, prefix: string) =>
  FOOTER_CONTACT.find((item) => item.icon === icon)!.href.replace(prefix, "");

const TUESDAY_TO_SATURDAY = [
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const openingHours = (dayOfWeek: string[], opens: string, closes: string) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek,
  opens,
  closes,
});

export const restaurantJsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": RESTAURANT_ID,
  name: SITE_NAME,
  alternateName: ["Michi Sushi", "Michi Sushi Bar", "Michi Café & Sushi Bar"],
  description:
    "Sushi bar en Granada: nigiri sushi, maki rolls y tapeo japonés en C/ Gutierre Tibón. Desayunos, comidas y cenas; reserva mesa online o pide a domicilio por Uber Eats y Glovo.",
  url: `${ORIGIN}/`,
  logo: {
    "@type": "ImageObject",
    url: `${ORIGIN}/icon.png`,
    contentUrl: `${ORIGIN}/icon.png`,
    width: 192,
    height: 192,
  },
  image: `${ORIGIN}/portada.jpg`,
  telephone: contactValue("phone", "tel:"),
  email: contactValue("mail", "mailto:"),
  priceRange: "10€ - 20€",
  currenciesAccepted: "EUR",
  paymentAccepted: "Efectivo, Tarjeta de crédito, Tarjeta de débito, NFC",
  servesCuisine: ["Asiática", "Japonesa", "Sushi", "Tapas", "Fusión"],
  acceptsReservations: `${ORIGIN}/reservation`,
  menu: `${ORIGIN}/product`,
  hasMenu: `${ORIGIN}/product`,
  hasMap: MICHI_DIRECTIONS_URL,
  sameAs: [
    contactValue("instagram", ""),
    "https://www.facebook.com/michisushigranada/",
  ],
  founder: { "@id": MILO_ID },
  amenityFeature: [
    {
      "@type": "LocationFeatureSpecification",
      name: "Terraza exterior",
      value: true,
    },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "C/ Gutierre Tibón, Santiago Lozano, 8, Local 2",
    addressLocality: "Granada",
    addressRegion: "Granada",
    postalCode: "18011",
    addressCountry: "ES",
  },
  areaServed: {
    "@type": "City",
    name: "Granada",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: MICHI_LOCATION.lat,
    longitude: MICHI_LOCATION.lng,
  },
  // Domingo cerrado: sin entrada.
  openingHoursSpecification: [
    openingHours(["Monday"], "08:00", "12:00"),
    openingHours(["Monday"], "20:00", "23:00"),
    openingHours(TUESDAY_TO_SATURDAY, "08:00", "16:00"),
    openingHours(TUESDAY_TO_SATURDAY, "20:00", "23:00"),
  ],
  potentialAction: {
    "@type": "ReserveAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${ORIGIN}/reservation`,
      inLanguage: "es-ES",
      actionPlatform: [
        "http://schema.org/DesktopWebPlatform",
        "http://schema.org/MobileWebPlatform",
      ],
    },
    result: {
      "@type": "FoodEstablishmentReservation",
      name: "Reserva de mesa",
    },
  },
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${ORIGIN}/`,
  name: SITE_NAME,
  alternateName: ["Michi Sushi", "michisushigranada.es"],
  inLanguage: "es-ES",
  publisher: {
    "@id": RESTAURANT_ID,
  },
};

const { "@context": _websiteContext, ...websiteNode } = websiteJsonLd;
const { "@context": _restaurantContext, ...restaurantNode } = restaurantJsonLd;

const MILO_IMAGE_URL = `${ORIGIN}${buildAboutImageUrl()}`;

const miloPersonNode = {
  "@type": "Person",
  "@id": MILO_ID,
  name: "Milo Márquez",
  jobTitle: "Chef",
  description: "Chef y creador de Michi.",
  url: `${ORIGIN}/about`,
  // public/images/Foto Milo.webp (1200×1600).
  image: {
    "@type": "ImageObject",
    url: MILO_IMAGE_URL,
    contentUrl: MILO_IMAGE_URL,
    width: 1200,
    height: 1600,
  },
  worksFor: { "@id": RESTAURANT_ID },
};

// Imagen principal de la home (public/portada.jpg, 1200x630); coincide con og:image.
export const homePrimaryImage = {
  "@type": "ImageObject",
  "@id": `${ORIGIN}/#primaryimage`,
  url: `${ORIGIN}/portada.jpg`,
  contentUrl: `${ORIGIN}/portada.jpg`,
  width: 1200,
  height: 630,
};

const homeWebPageNode = {
  "@type": "WebPage",
  "@id": `${ORIGIN}/#webpage`,
  url: `${ORIGIN}/`,
  name: HOME_TITLE,
  description: HOME_DESCRIPTION,
  inLanguage: "es-ES",
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": RESTAURANT_ID },
  primaryImageOfPage: homePrimaryImage,
};

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [websiteNode, homeWebPageNode, restaurantNode, miloPersonNode],
};

/** Migas Inicio › sección, con los nombres del pie (FOOTER_SECTIONS). */
function breadcrumbNode(path: string) {
  const label = (href: string) =>
    FOOTER_SECTIONS.find((section) => section.href === href)!.label;
  return {
    "@type": "BreadcrumbList",
    "@id": `${ORIGIN}${path}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: label("/"), item: `${ORIGIN}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: label(path),
        item: `${ORIGIN}${path}`,
      },
    ],
  };
}

function pageNode(
  path: string,
  title: string,
  description: string,
  extra: Record<string, unknown> = {},
  type = "WebPage",
) {
  return {
    "@type": type,
    "@id": `${ORIGIN}${path}#webpage`,
    url: `${ORIGIN}${path}`,
    name: withSiteName(title),
    description,
    inLanguage: "es-ES",
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": `${ORIGIN}${path}#breadcrumb` },
    ...extra,
  };
}

export const locationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    pageNode("/location", LOCATION_TITLE, LOCATION_DESCRIPTION, {
      about: { "@id": RESTAURANT_ID },
      mainEntity: { "@id": RESTAURANT_ID },
    }),
    breadcrumbNode("/location"),
    restaurantNode,
  ],
};

export const productJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    pageNode("/product", PRODUCT_TITLE, PRODUCT_DESCRIPTION, {
      mainEntity: { "@id": MENU_ID },
    }),
    {
      "@type": "Menu",
      "@id": MENU_ID,
      name: `Carta de ${SITE_NAME}`,
      url: `${ORIGIN}/product`,
      inLanguage: "es-ES",
    },
    breadcrumbNode("/product"),
  ],
};

/**
 * Ruta de categoría de la carta (spec 014, RF-28): página web propia y migas
 * Inicio › Carta › título visible de la categoría (sin plantilla). Sin Menu ni
 * productos; el JSON-LD de `/product` no cambia.
 */
export function categoryJsonLd(slug: CategorySlug) {
  const path = `/product/${slug}`;
  const { title, description } = CATEGORY_PAGE_META[slug];
  const route = CATEGORY_ROUTES.find((candidate) => candidate.slug === slug)!;
  const carta = breadcrumbNode("/product");
  return {
    "@context": "https://schema.org",
    "@graph": [
      pageNode(path, title, description),
      {
        ...carta,
        "@id": `${ORIGIN}${path}#breadcrumb`,
        itemListElement: [
          ...carta.itemListElement,
          {
            "@type": "ListItem",
            position: 3,
            name: route.label,
            item: `${ORIGIN}${path}`,
          },
        ],
      },
    ],
  };
}

export const reservationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    pageNode("/reservation", RESERVATION_TITLE, RESERVATION_DESCRIPTION),
    breadcrumbNode("/reservation"),
  ],
};

export const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    pageNode(
      "/about",
      ABOUT_META_TITLE,
      ABOUT_META_DESCRIPTION,
      { mainEntity: { "@id": MILO_ID } },
      "AboutPage",
    ),
    miloPersonNode,
    breadcrumbNode("/about"),
  ],
};
