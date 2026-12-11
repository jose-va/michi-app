import type { MetadataRoute } from "next";
import { CATEGORY_ROUTES } from "@/common/mappers/category-route.mapper";

const BASE_URL = "https://michisushigranada.es";

// Rutas de categoría de la carta (spec 014, RF-27): fecha del commit que las
// publica; se ajusta justo antes del commit (tarea T10).
const CATEGORY_ROUTES_LAST_MODIFIED = "2026-12-11";

// lastModified: fecha real (yyyy-MM-dd) del último cambio de contenido,
// título/descripción o JSON-LD de cada URL. Sin priority ni changeFrequency:
// Google los ignora.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/`, lastModified: "2026-12-11" },
    { url: `${BASE_URL}/product`, lastModified: "2026-12-11" },
    ...CATEGORY_ROUTES.map((route) => ({
      url: `${BASE_URL}/product/${route.slug}`,
      lastModified: CATEGORY_ROUTES_LAST_MODIFIED,
    })),
    { url: `${BASE_URL}/reservation`, lastModified: "2026-12-11" },
    { url: `${BASE_URL}/location`, lastModified: "2026-12-11" },
    { url: `${BASE_URL}/about`, lastModified: "2026-12-11" },
  ];
}
