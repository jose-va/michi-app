export const restaurantJsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": "https://michisushigranada.es/#restaurant",
  name: "Michi Sushi Granada",
  description:
    "Bienvenido a Michi Sushi, tu destino para disfrutar del auténtico sushi y tapeo en Granada.",
  url: "https://michisushigranada.es",
  logo: "https://michisushigranada.es/icon.png",
  image: "https://michisushigranada.es/portada.jpg",
  telephone: "+34673821148",
  priceRange: "10€ - 20€",
  currenciesAccepted: "EUR",
  paymentAccepted: "Efectivo, Tarjeta de crédito, Tarjeta de débito, NFC",
  servesCuisine: ["Asiática", "Japonesa", "Sushi", "Tapas", "Fusión", "Nikkei"],
  acceptsReservations: "True",
  menu: "https://michisushigranada.es/product",
  hasMap: "https://maps.google.com/?q=Michi+Sushi+Granada",
  sameAs: ["https://www.instagram.com/michisushigranada"],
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
    latitude: 37.197459,
    longitude: -3.601981,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday"],
      opens: "20:00",
      closes: "23:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "16:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "20:00",
      closes: "23:00",
    },
  ],
  potentialAction: {
    "@type": "ReserveAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://michisushigranada.es/reservation",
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
  "@id": "https://michisushigranada.es/#website",
  url: "https://michisushigranada.es/",
  name: "Michi Sushi Granada",
  alternateName: ["Michi Sushi", "michisushigranada.es"],
  inLanguage: "es-ES",
  publisher: {
    "@id": "https://michisushigranada.es/#restaurant",
  },
};

const { "@context": _websiteContext, ...websiteNode } = websiteJsonLd;
const { "@context": _restaurantContext, ...restaurantNode } = restaurantJsonLd;

// Imagen principal de la home (public/portada.jpg, 1200x630); coincide con og:image.
export const homePrimaryImage = {
  "@type": "ImageObject",
  "@id": "https://michisushigranada.es/#primaryimage",
  url: "https://michisushigranada.es/portada.jpg",
  contentUrl: "https://michisushigranada.es/portada.jpg",
  width: 1200,
  height: 630,
};

const homeWebPageNode = {
  "@type": "WebPage",
  "@id": "https://michisushigranada.es/#webpage",
  url: "https://michisushigranada.es/",
  name: "Michi Sushi Granada",
  inLanguage: "es-ES",
  isPartOf: { "@id": "https://michisushigranada.es/#website" },
  about: { "@id": "https://michisushigranada.es/#restaurant" },
  primaryImageOfPage: homePrimaryImage,
};

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [websiteNode, homeWebPageNode, restaurantNode],
};
