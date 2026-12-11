import { allergens as ALLERGEN_CATALOG } from "@/common/mappers/allergen.mapper";
import {
  MAIN_FILTER_OPTIONS,
  resolveCategoryFilter,
  type ResolvedCategoryFilter,
} from "@/common/mappers/main-category.mapper";
import {
  findCategoryRoute,
  fromUrlCode,
  getCategoryPath,
  PRODUCT_BASE_PATH,
  resolveLegacyCategory,
  toUrlCode,
} from "@/common/mappers/category-route.mapper";
import {
  hasSubcategoryChips,
  isSubcategoryOf,
  type SubcategoryChip,
} from "@/common/mappers/subcategory.mapper";

/** Lector mínimo de parámetros: lo cumplen `URLSearchParams` y `ReadonlyURLSearchParams`. */
export type SearchParamsReader = { getAll(name: string): string[] };

export type SubcategorySelection =
  | { kind: "none" }
  | { kind: "selected"; code: string }
  | { kind: "invalid" };

export type ProductQuery = {
  category: ResolvedCategoryFilter;
  subcategory: SubcategorySelection;
  /** Recortado y en minúsculas; "" = sin nombre. */
  name: string;
  /** Solo códigos del catálogo, sin duplicados, en el orden del catálogo. */
  allergens: string[];
  /** Entero seguro >= 0 (base 0). */
  page: number;
};

/** Adapta los `searchParams` de una página de Next al lector común. */
export function toSearchParamsReader(
  raw: Record<string, string | string[] | undefined>,
): SearchParamsReader {
  return {
    getAll(name: string): string[] {
      if (!Object.hasOwn(raw, name)) return [];
      const value = raw[name];
      if (value === undefined) return [];
      return Array.isArray(value) ? [...value] : [value];
    },
  };
}

/** `undefined` si falta; si está, el primer valor no vacío o "" si todos lo están. */
function firstValue(params: SearchParamsReader, name: string): string | undefined {
  const values = params.getAll(name);
  if (values.length === 0) return undefined;
  return values.find((value) => value.trim() !== "") ?? "";
}

export function normalizeName(typed: string): string {
  return typed.trim().toLocaleLowerCase();
}

/** Solo códigos del catálogo, sin duplicados y en su orden; `_` y `-` equivalentes (RF-11). */
export function normalizeAllergens(list: readonly string[]): string[] {
  const wanted = new Set(list.map(fromUrlCode));
  return ALLERGEN_CATALOG.filter((code) => wanted.has(code));
}

/** Une todos los `allergens` y los separa solo por comas (RF-11). */
function readAllergens(params: SearchParamsReader): string[] {
  return normalizeAllergens(params.getAll("allergens").flatMap((value) => value.split(",")));
}

function parsePage(raw: string | undefined): number {
  if (raw === undefined) return 0;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  const page = Number(trimmed);
  return Number.isSafeInteger(page) ? page : 0;
}

function parseSubcategory(
  category: ResolvedCategoryFilter,
  raw: string | undefined,
): SubcategorySelection {
  if (raw === undefined) return { kind: "none" };
  if (category.kind !== "main" || !hasSubcategoryChips(category.main)) return { kind: "invalid" };
  const code = fromUrlCode(raw);
  return isSubcategoryOf(category.main, code) ? { kind: "selected", code } : { kind: "invalid" };
}

/**
 * Interpretación única de la consulta de la carta (spec 014, RF-12): la
 * categoría llega de la ruta y el parámetro `category` se ignora (RF-16).
 */
export function parseProductQuery(category: ResolvedCategoryFilter, params: SearchParamsReader): ProductQuery {
  return {
    category,
    subcategory: parseSubcategory(category, firstValue(params, "subcategory")),
    name: normalizeName(firstValue(params, "name") ?? ""),
    allergens: readAllergens(params),
    page: parsePage(firstValue(params, "page")),
  };
}

/** Categoría de una ruta de la carta: `/product` = «Todos»; slug desconocido = no válida. */
function resolveRouteCategory(pathname: string): ResolvedCategoryFilter {
  if (pathname === PRODUCT_BASE_PATH) return { kind: "all" };
  const prefix = `${PRODUCT_BASE_PATH}/`;
  if (!pathname.startsWith(prefix)) return { kind: "invalid" };
  const segment = pathname.slice(prefix.length);
  if (segment.includes("/")) return { kind: "invalid" };
  return findCategoryRoute(segment)?.filter ?? { kind: "invalid" };
}

/** Interpretación de ruta + consulta para los controles cliente (RF-12, RF-16). */
export function parseProductLocation(pathname: string, params: SearchParamsReader): ProductQuery {
  return parseProductQuery(resolveRouteCategory(pathname), params);
}

/** Clave de la consulta normalizada para el `Suspense` (RF-22). */
export function getProductQueryKey(query: ProductQuery): string {
  const { category, subcategory } = query;
  const categoryKey = category.kind === "main" ? `main:${category.main}` : category.kind;
  const subcategoryKey = subcategory.kind === "selected" ? `sub:${subcategory.code}` : subcategory.kind;
  return JSON.stringify([categoryKey, subcategoryKey, query.name, query.allergens, query.page]);
}

/**
 * Forma canónica de la consulta, sin «?»; "" si no hay nada que escribir
 * (spec 014, RF-8, RF-10, RF-13, RF-22): orden fijo `subcategory`, `name`,
 * `allergens` (comas literales) y `page`; nunca `category` ni ajenos.
 */
export function serializeProductQuery(query: ProductQuery): string {
  const parts: string[] = [];
  if (query.subcategory.kind === "selected") parts.push(`subcategory=${toUrlCode(query.subcategory.code)}`);
  if (query.name !== "") parts.push(new URLSearchParams({ name: query.name }).toString());
  if (query.allergens.length > 0) parts.push(`allergens=${query.allergens.map(toUrlCode).join(",")}`);
  if (query.page > 0) parts.push(`page=${query.page}`);
  return parts.join("&");
}

/** Dirección canónica: la ruta de la categoría de la consulta y, si hay, «?» + consulta (D-3). */
export function buildProductHref(query: ProductQuery): string {
  const path = getCategoryPath(query.category);
  const search = serializeProductQuery(query);
  return search === "" ? path : `${path}?${search}`;
}

/**
 * Destino canónico y relativo de una dirección antigua `/product?category=…`
 * (spec 014, RF-18 a RF-22, RNF-4); `null` si no lleva `category`. Descarta
 * `page` si descarta una `subcategory` presente o si `category` está vacía o
 * no es válida (con `all` se conserva).
 */
export function resolveLegacyProductRedirect(params: SearchParamsReader): string | null {
  if (params.getAll("category").length === 0) return null;
  const legacy = resolveLegacyCategory(firstValue(params, "category"));
  const category: ResolvedCategoryFilter = legacy.kind === "route" ? legacy.filter : { kind: "all" };
  const query = parseProductQuery(category, params);
  const droppedSubcategory =
    params.getAll("subcategory").length > 0 && query.subcategory.kind !== "selected";
  const dropPage = legacy.kind === "invalid" || droppedSubcategory;
  return buildProductHref({
    ...query,
    subcategory: query.subcategory.kind === "invalid" ? { kind: "none" } : query.subcategory,
    page: dropPage ? 0 : query.page,
  });
}

/** Cambia la principal: quita la subcategoría y vuelve a la página 1 (RF-16). */
export function withCategory(query: ProductQuery, value: string): ProductQuery {
  return { ...query, category: resolveCategoryFilter(value), subcategory: { kind: "none" }, page: 0 };
}

/**
 * Opción marcada en el desplegable de categorías: "all" («Todos») sin
 * `category` o con `all`; "" (sin selección) si no es válida.
 */
export function getSelectedCategoryOption(query: ProductQuery): string {
  const { category } = query;
  if (category.kind === "main") return category.main;
  if (category.kind === "invalid") return "";
  return category.kind;
}

/**
 * Pulsación en el desplegable: otra opción la elige; repulsar la elegida
 * vuelve a «Todos»; pulsar «Todos» ya elegido no navega (`null`).
 */
export function decideCategoryPress(current: ProductQuery, pressed: string): ProductQuery | null {
  const selected = getSelectedCategoryOption(current);
  if (pressed !== selected) return withCategory(current, pressed);
  if (selected === "all") return null;
  return withCategory(current, "all");
}

export type CategoryMenuItem = {
  value: (typeof MAIN_FILTER_OPTIONS)[number]["value"];
  /** Texto visible de la opción. */
  label: string;
  /** Destino del enlace (RF-6, RF-7). */
  href: string;
  /** Opción marcada → `aria-current="page"` (RF-5). */
  current: boolean;
};

/**
 * Opciones del menú de categorías (spec 014, RF-5 a RF-7): las 10 de RF-1 en
 * orden; la marcada apunta a «Todos» y las demás a su ruta, conservando nombre
 * y alérgenos, sin subcategoría ni página. Coincide con `decideCategoryPress`.
 */
export function getCategoryMenuItems(query: ProductQuery): CategoryMenuItem[] {
  const selected = getSelectedCategoryOption(query);
  return MAIN_FILTER_OPTIONS.map((option) => {
    const current = option.value === selected;
    const target = withCategory(query, current ? "all" : option.value);
    return { value: option.value, label: option.label, href: buildProductHref(target), current };
  });
}

/** `null` = sin chip elegido; vuelve a la página 1 (spec 014, RF-38, RF-39). */
export function withSubcategory(query: ProductQuery, code: string | null): ProductQuery {
  return {
    ...query,
    subcategory: code === null ? { kind: "none" } : { kind: "selected", code },
    page: 0,
  };
}

/** Conserva la subcategoría y vuelve a la página 1 (RF-16). */
export function withName(query: ProductQuery, typed: string): ProductQuery {
  return { ...query, name: normalizeName(typed), page: 0 };
}

/** Conserva la subcategoría y vuelve a la página 1 (RF-16). */
export function withAllergens(query: ProductQuery, list: readonly string[]): ProductQuery {
  return { ...query, allergens: normalizeAllergens(list), page: 0 };
}

export function withPage(query: ProductQuery, page: number): ProductQuery {
  return { ...query, page: Number.isSafeInteger(page) && page > 0 ? page : 0 };
}

/** Chip elegido: el código de la subcategoría o `null` (ninguno) con `none`/`invalid` (spec 014, RF-37, RF-15). */
export function getSelectedChip(query: ProductQuery): string | null {
  return query.subcategory.kind === "selected" ? query.subcategory.code : null;
}

function sameMainCategory(a: ProductQuery, b: ProductQuery): boolean {
  return a.category.kind === "main" && b.category.kind === "main" && a.category.main === b.category.main;
}

/**
 * Consulta cuyo chip se ve (spec 014, RF-40): la optimista si es de la misma
 * principal que la real y su chip es «ninguno» o uno de los pintados; si no
 * (p. ej. «Atrás» o cambio de principal con una transición de chip pendiente),
 * la real. El marcado y la decisión de la siguiente pulsación salen de ella.
 */
export function resolveChipBase(
  optimistic: ProductQuery,
  query: ProductQuery,
  chips: readonly SubcategoryChip[],
): ProductQuery {
  const candidate = getSelectedChip(optimistic);
  const visible =
    sameMainCategory(optimistic, query) &&
    (candidate === null || chips.some((chip) => chip.value === candidate));
  return visible ? optimistic : query;
}

/** Chip que se ve elegido: uno de `chips` o `null` (spec 014, RF-37, RF-40). */
export function resolveSelectedChip(
  optimistic: ProductQuery,
  query: ProductQuery,
  chips: readonly SubcategoryChip[],
): string | null {
  return getSelectedChip(resolveChipBase(optimistic, query, chips));
}

/**
 * Pulsación de un chip sobre la consulta que se ve (spec 014, RF-38, RF-39):
 * el elegido se deselecciona; cualquier otro se elige. Siempre navega, en la
 * misma ruta, conservando nombre y alérgenos y en la página 1.
 */
export function decideChipPress(visible: ProductQuery, pressed: string): ProductQuery {
  return getSelectedChip(visible) === pressed
    ? withSubcategory(visible, null)
    : withSubcategory(visible, pressed);
}
