import { getCategoryTitle } from "@/common/mappers/category.mapper";
import type { MainCategory } from "@/common/mappers/main-category.mapper";

export type ChipMainCategory = "STARTERS" | "HOT_KITCHEN" | "SUSHI_CLASSIC" | "MAKIS_ROLLS" | "SPECIAL";

export const SUBCATEGORIES_BY_MAIN: Readonly<Record<ChipMainCategory, readonly string[]>> = Object.freeze({
  STARTERS: Object.freeze(["HOT_STARTERS", "FRESH_STARTERS", "SOGIZUKURI", "TARTAR"]),
  HOT_KITCHEN: Object.freeze(["HOT_DISHES", "ZUKE_DON"]),
  SUSHI_CLASSIC: Object.freeze(["NIGIRI_SUSHI", "GUNKAN_SUSHI", "TEMAKI"]),
  MAKIS_ROLLS: Object.freeze(["HOSOMAKI", "KATSUMAKI", "URAMAKI", "FUTOMAKI"]),
  SPECIAL: Object.freeze(["HOT_MAKI", "SPECIAL_MAKI"]),
});

export const CHIP_MAIN_CATEGORIES = Object.keys(SUBCATEGORIES_BY_MAIN) as ChipMainCategory[];

export const ALL_SUBCATEGORIES_CHIP = "all";
export const ALL_SUBCATEGORIES_LABEL = "Todas";

/** `value` es `ALL_SUBCATEGORIES_CHIP` o el código de subcategoría en MAYÚSCULAS. */
export type SubcategoryChip = { value: string; label: string };

export function hasSubcategoryChips(main: MainCategory): main is ChipMainCategory {
  return Object.hasOwn(SUBCATEGORIES_BY_MAIN, main);
}

export function isSubcategoryOf(main: MainCategory, code: string): boolean {
  return hasSubcategoryChips(main) && SUBCATEGORIES_BY_MAIN[main].includes(code);
}

export function getSubcategoryChips(main: MainCategory): SubcategoryChip[] {
  if (!hasSubcategoryChips(main)) return [];
  return [
    { value: ALL_SUBCATEGORIES_CHIP, label: ALL_SUBCATEGORIES_LABEL },
    ...SUBCATEGORIES_BY_MAIN[main].map((code) => ({ value: code, label: getCategoryTitle(code) })),
  ];
}
