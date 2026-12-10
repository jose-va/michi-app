import { allergens as ALLERGEN_CATALOG } from "@/common/mappers/allergen.mapper";
import {
  resolveCategoryFilter,
  type ResolvedCategoryFilter,
} from "@/common/mappers/main-category.mapper";
import {
  ALL_SUBCATEGORIES_CHIP,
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

export function normalizeAllergens(list: readonly string[]): string[] {
  const wanted = new Set(list.map((value) => value.trim().toUpperCase()));
  return ALLERGEN_CATALOG.filter((code) => wanted.has(code));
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
  const code = raw.trim().toUpperCase();
  return isSubcategoryOf(category.main, code) ? { kind: "selected", code } : { kind: "invalid" };
}

/** Interpretación única de la consulta de `/product` (RF-13, RF-14, RF-17, RF-29). */
export function parseProductQuery(params: SearchParamsReader): ProductQuery {
  const category = resolveCategoryFilter(firstValue(params, "category"));
  return {
    category,
    subcategory: parseSubcategory(category, firstValue(params, "subcategory")),
    name: normalizeName(firstValue(params, "name") ?? ""),
    allergens: normalizeAllergens(params.getAll("allergens")),
    page: parsePage(firstValue(params, "page")),
  };
}

/** Clave de la consulta normalizada para el `Suspense` (RF-22). */
export function getProductQueryKey(query: ProductQuery): string {
  const { category, subcategory } = query;
  const categoryKey = category.kind === "main" ? `main:${category.main}` : category.kind;
  const subcategoryKey = subcategory.kind === "selected" ? `sub:${subcategory.code}` : subcategory.kind;
  return JSON.stringify([categoryKey, subcategoryKey, query.name, query.allergens, query.page]);
}

/** Forma canónica de la consulta, sin «?»; "" si no hay nada que escribir (RF-12, RF-18, RF-29). */
export function serializeProductQuery(query: ProductQuery): string {
  const params = new URLSearchParams();
  const { category, subcategory } = query;
  if (category.kind === "main") params.append("category", category.main);
  else if (category.kind === "featured") params.append("category", "featured");
  else if (category.kind === "vegan") params.append("category", "vegan");
  if (subcategory.kind === "selected") params.append("subcategory", subcategory.code);
  if (query.name !== "") params.append("name", query.name);
  for (const allergen of query.allergens) params.append("allergens", allergen);
  if (query.page > 0) params.append("page", String(query.page));
  return params.toString();
}

export function buildProductHref(pathname: string, query: ProductQuery): string {
  const search = serializeProductQuery(query);
  return search === "" ? pathname : `${pathname}?${search}`;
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

/** `null` = «Todas»; vuelve a la página 1 (RF-4, RF-5). */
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

/** Chip elegido: el código de la subcategoría o «Todas» con `none`/`invalid` (RF-3). */
export function getSelectedChip(query: ProductQuery): string {
  return query.subcategory.kind === "selected" ? query.subcategory.code : ALL_SUBCATEGORIES_CHIP;
}

function sameMainCategory(a: ProductQuery, b: ProductQuery): boolean {
  return a.category.kind === "main" && b.category.kind === "main" && a.category.main === b.category.main;
}

/**
 * Chip marcado de la tira: el de la consulta optimista solo si su principal es
 * la de la consulta real y está entre los chips pintados; si no (p. ej. «Atrás»
 * o cambio de principal con una transición de chip pendiente), el de la consulta
 * real. Siempre hay uno marcado (RF-3, RF-11, RF-28).
 */
export function resolveSelectedChip(
  optimistic: ProductQuery,
  query: ProductQuery,
  chips: readonly SubcategoryChip[],
): string {
  const candidate = getSelectedChip(optimistic);
  const useOptimistic =
    sameMainCategory(optimistic, query) && chips.some((chip) => chip.value === candidate);
  return useOptimistic ? candidate : getSelectedChip(query);
}

/** Consulta destino al pulsar un chip o `null` si no hay que navegar (RF-6, RF-28, CL-15, CL-26). */
export function decideChipPress(current: ProductQuery, pressed: string): ProductQuery | null {
  if (pressed === getSelectedChip(current)) {
    if (pressed === ALL_SUBCATEGORIES_CHIP && current.subcategory.kind === "invalid") {
      return withSubcategory(current, null);
    }
    return null;
  }
  return withSubcategory(current, pressed === ALL_SUBCATEGORIES_CHIP ? null : pressed);
}
