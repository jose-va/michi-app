import { FEATURED_CATEGORY, VEGAN_CATEGORY, getCategoryDescription, getCategoryTitle } from "@/common/mappers/category.mapper";
import { getMainCategoryDescription, getMainCategoryTitle } from "@/common/mappers/main-category.mapper";
import type { Page, Product } from "@/common/types/product.types";
import { paginateProducts } from "@/common/utils/product-pagination";
import type { ProductQuery } from "@/common/utils/product-query";

/** Lecturas del backend que necesita el listado; en la página, un envoltorio de `ProductService`. */
export type ProductListingSource = {
  searchProducts(params: { category?: string; name?: string; allergens?: string[] }): Promise<Product[]>;
  getFeaturedProducts(params: { name?: string; allergens?: string[] }): Promise<Product[]>;
  getVeganProducts(params: { name?: string; allergens?: string[] }): Promise<Product[]>;
  getProducts(page: number): Promise<Page<Product> | undefined>;
};

export type ListingFocusTarget = "heading" | "region" | "empty";

export type ProductListingView =
  | { kind: "empty" }
  | {
      kind: "results";
      /** Solo con principal, subcategoría, Destacados o Veganos. */
      title?: string;
      description?: string;
      page: Page<Product>;
      /** «Productos, página N de M». */
      regionLabel: string;
      focusTarget: "heading" | "region";
    };

/** Filtra por subcategoría conservando el orden del backend; `null` = sin filtro (RF-15). */
export function filterBySubcategory(products: Product[], code: string | null): Product[] {
  if (code === null) return products;
  return products.filter((product) => product.category === code);
}

/** Nombre accesible de la región del listado, con N desde 1 y recortado a la última (RF-23). */
export function getListingRegionLabel(pageNumber: number, totalPages: number): string {
  const total = Math.max(1, totalPages);
  const current = Math.min(Math.max(0, pageNumber), total - 1) + 1;
  return `Productos, página ${current} de ${total}`;
}

/** Destino del foco al paginar: h2 con principal, Destacados o Veganos; región sin principal (RF-23). */
export function getListingFocusTarget(query: ProductQuery): "heading" | "region" {
  const { kind } = query.category;
  return kind === "main" || kind === "featured" || kind === "vegan" ? "heading" : "region";
}

/** Solo las claves con valor: el backend recibe `name` recortado y solo alérgenos del catálogo. */
function textFilters(query: ProductQuery): { name?: string; allergens?: string[] } {
  return {
    ...(query.name !== "" ? { name: query.name } : {}),
    ...(query.allergens.length > 0 ? { allergens: [...query.allergens] } : {}),
  };
}

/**
 * Decide qué se pide al backend, filtra por subcategoría antes de paginar y
 * devuelve el modelo de vista del listado (RF-14, RF-15, RF-20, RF-23, RF-29).
 * La subcategoría nunca se envía al backend.
 */
export async function loadProductListing(
  query: ProductQuery,
  source: ProductListingSource,
  size?: number,
): Promise<ProductListingView> {
  const { category, subcategory } = query;
  if (category.kind === "invalid" || subcategory.kind === "invalid") return { kind: "empty" };

  let products: Product[];
  let title: string | undefined;
  let description: string | undefined;

  if (category.kind === "featured") {
    products = await source.getFeaturedProducts(textFilters(query));
    title = getCategoryTitle(FEATURED_CATEGORY);
    description = getCategoryDescription(FEATURED_CATEGORY);
  } else if (category.kind === "vegan") {
    products = await source.getVeganProducts(textFilters(query));
    title = getCategoryTitle(VEGAN_CATEGORY);
    description = getCategoryDescription(VEGAN_CATEGORY);
  } else if (category.kind === "main") {
    const found = await source.searchProducts({ category: category.main, ...textFilters(query) });
    const code = subcategory.kind === "selected" ? subcategory.code : null;
    products = filterBySubcategory(found ?? [], code);
    title = code ? getCategoryTitle(code) : getMainCategoryTitle(category.main);
    description = code ? getCategoryDescription(code) : getMainCategoryDescription(category.main);
  } else if (query.name !== "" || query.allergens.length > 0) {
    products = await source.searchProducts(textFilters(query));
  } else {
    const data = await source.getProducts(query.page);
    if (!data) return { kind: "empty" };
    return {
      kind: "results",
      page: data,
      regionLabel: getListingRegionLabel(data.number, data.totalPages),
      focusTarget: "region",
    };
  }

  if (!products || products.length === 0) return { kind: "empty" };

  const page = paginateProducts(products, query.page, size);
  return {
    kind: "results",
    ...(title !== undefined ? { title } : {}),
    ...(description !== undefined ? { description } : {}),
    page,
    regionLabel: getListingRegionLabel(page.number, page.totalPages),
    focusTarget: getListingFocusTarget(query),
  };
}
