import {
  getMainCategoryTitle,
  isMainCategory,
  type MainCategory,
  type ResolvedCategoryFilter,
} from "@/common/mappers/main-category.mapper";

export type CategorySlug =
  | "featured"
  | "starters"
  | "dishes"
  | "sushi"
  | "maki-rolls"
  | "special"
  | "vegan"
  | "combos"
  | "desserts";

export type CategoryRouteFilter = Exclude<ResolvedCategoryFilter, { kind: "all" } | { kind: "invalid" }>;

export type CategoryRoute = {
  slug: CategorySlug;
  filter: CategoryRouteFilter;
  /** Nombre visible de la categoría (migas de pan). */
  label: string;
};

export const PRODUCT_BASE_PATH = "/product";

function mainRoute(slug: CategorySlug, main: MainCategory): CategoryRoute {
  return { slug, filter: { kind: "main", main }, label: getMainCategoryTitle(main) };
}

/** Tabla fija slug ↔ categoría, en el orden del menú de categorías (sin «Todos» = `/product`). */
export const CATEGORY_ROUTES: readonly CategoryRoute[] = Object.freeze([
  { slug: "featured", filter: { kind: "featured" }, label: "Destacados" },
  mainRoute("starters", "STARTERS"),
  mainRoute("dishes", "HOT_KITCHEN"),
  mainRoute("sushi", "SUSHI_CLASSIC"),
  mainRoute("maki-rolls", "MAKIS_ROLLS"),
  mainRoute("special", "SPECIAL"),
  { slug: "vegan", filter: { kind: "vegan" }, label: "Veganos" },
  mainRoute("combos", "COMBOS"),
  mainRoute("desserts", "DESSERTS"),
]);

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Ruta de categoría del segmento: decodificado y sin distinguir mayúsculas; sin recortar espacios. */
export function findCategoryRoute(segment: string): CategoryRoute | null {
  const lower = safeDecode(segment).toLowerCase();
  return CATEGORY_ROUTES.find((route) => route.slug === lower) ?? null;
}

function sameFilter(a: ResolvedCategoryFilter, b: ResolvedCategoryFilter): boolean {
  if (a.kind === "main" && b.kind === "main") return a.main === b.main;
  return a.kind === b.kind;
}

/** Ruta de un filtro de categoría; la carta general (y un filtro no válido) es `/product`. */
export function getCategoryPath(filter: ResolvedCategoryFilter): string {
  const route = CATEGORY_ROUTES.find((candidate) => sameFilter(candidate.filter, filter));
  return route ? `${PRODUCT_BASE_PATH}/${route.slug}` : PRODUCT_BASE_PATH;
}

/** `true` en `/product` y en `/product/<slug válido>` (con o sin barra final). */
export function isProductRoutePath(pathname: string): boolean {
  const path = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (path === PRODUCT_BASE_PATH) return true;
  const prefix = `${PRODUCT_BASE_PATH}/`;
  if (!path.startsWith(prefix)) return false;
  const rest = path.slice(prefix.length);
  return !rest.includes("/") && findCategoryRoute(rest) !== null;
}

/** Código de la dirección: `SESAME_SEEDS` → `sesame-seeds`. */
export function toUrlCode(code: string): string {
  return code.toLowerCase().replaceAll("_", "-");
}

/** Código interno desde la dirección: ` Sesame-Seeds ` → `SESAME_SEEDS`. */
export function fromUrlCode(raw: string): string {
  return raw.trim().toUpperCase().replaceAll("-", "_");
}

export type LegacyCategory =
  | { kind: "route"; filter: CategoryRouteFilter }
  | { kind: "all" }
  | { kind: "invalid" };

/** Valor de `category` de una dirección antigua: solo códigos (no slugs), con `_` y `-` equivalentes. */
export function resolveLegacyCategory(raw: string | undefined): LegacyCategory {
  if (raw == null) return { kind: "invalid" };
  const lower = raw.trim().toLowerCase().replaceAll("-", "_");
  if (lower === "") return { kind: "invalid" };
  if (lower === "all") return { kind: "all" };
  if (lower === "featured") return { kind: "route", filter: { kind: "featured" } };
  if (lower === "vegan") return { kind: "route", filter: { kind: "vegan" } };
  const upper = lower.toUpperCase();
  if (isMainCategory(upper)) return { kind: "route", filter: { kind: "main", main: upper } };
  return { kind: "invalid" };
}
