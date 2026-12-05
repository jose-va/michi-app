import type { MetadataRoute } from "next";

const BASE_URL = "https://michisushigranada.es";

// lastModified: fecha real (yyyy-MM-dd) del último cambio de contenido,
// título/descripción o JSON-LD de cada URL. Sin priority ni changeFrequency:
// Google los ignora.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/`, lastModified: "2026-12-04" },
    { url: `${BASE_URL}/product`, lastModified: "2026-12-04" },
    { url: `${BASE_URL}/reservation`, lastModified: "2026-12-04" },
    { url: `${BASE_URL}/location`, lastModified: "2026-12-04" },
    { url: `${BASE_URL}/about`, lastModified: "2026-12-04" },
  ];
}
