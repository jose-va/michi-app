import { getCategoryTitle } from "@/common/mappers/category.mapper";
import type { MainCategory } from "@/common/mappers/main-category.mapper";

export type ChipMainCategory = "STARTERS" | "HOT_KITCHEN" | "SUSHI_CLASSIC" | "MAKIS_ROLLS" | "SPECIAL";

export const SUBCATEGORIES_BY_MAIN: Readonly<Record<ChipMainCategory, readonly string[]>> = Object.freeze({
  STARTERS: Object.freeze(["HOT_STARTERS", "FRESH_STARTERS", "SOGIZUKURI", "TARTAR"]),
  HOT_KITCHEN: Object.freeze(["HOT_DISHES", "ZUKE_DON"]),
  SUSHI_CLASSIC: Object.freeze(["NIGIRI_SUSHI", "GUNKAN_SUSHI", "TEMAKI"]),
  MAKIS_ROLLS: Object.freeze(["HOSOMAKI", "KATSUMAKI", "URAMAKI", "FUTOMAKI"]),
  SPECIAL: Object.freeze(["SPECIAL_MAKI", "HOT_MAKI"]),
});

export const CHIP_MAIN_CATEGORIES = Object.keys(SUBCATEGORIES_BY_MAIN) as ChipMainCategory[];

/** `value` es el código de subcategoría en MAYÚSCULAS. */
export type SubcategoryChip = { value: string; label: string };

export function hasSubcategoryChips(main: MainCategory): main is ChipMainCategory {
  return Object.hasOwn(SUBCATEGORIES_BY_MAIN, main);
}

export function isSubcategoryOf(main: MainCategory, code: string): boolean {
  return hasSubcategoryChips(main) && SUBCATEGORIES_BY_MAIN[main].includes(code);
}

/** Solo la lista fija de la principal, en su orden, sin chip «Todas» (spec 014, RF-37). */
export function getSubcategoryChips(main: MainCategory): SubcategoryChip[] {
  if (!hasSubcategoryChips(main)) return [];
  return SUBCATEGORIES_BY_MAIN[main].map((code) => ({ value: code, label: getCategoryTitle(code) }));
}
