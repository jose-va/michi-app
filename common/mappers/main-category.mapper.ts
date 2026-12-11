export type MainCategory =
  | "STARTERS"
  | "HOT_KITCHEN"
  | "SUSHI_CLASSIC"
  | "MAKIS_ROLLS"
  | "SPECIAL"
  | "COMBOS"
  | "DESSERTS";

export const MAIN_CATEGORIES: MainCategory[] = [
  "STARTERS",
  "HOT_KITCHEN",
  "SUSHI_CLASSIC",
  "MAKIS_ROLLS",
  "SPECIAL",
  "COMBOS",
  "DESSERTS",
];

const mainCategoryInfo: Record<MainCategory, { title: string; description: string }> = {
  STARTERS: {
    title: "Entrantes",
    description: "Para empezar: entrantes, tartar y sogizukuri.",
  },
  HOT_KITCHEN: {
    title: "Platos calientes",
    description: "Raciones de arroz y fideos calientes.",
  },
  SUSHI_CLASSIC: {
    title: "Sushi clásico",
    description: "Nigiri sushi, gunkan, temaki y otros bocados clásicos.",
  },
  MAKIS_ROLLS: {
    title: "Rolls y makis",
    description: "Piezas de sushi enrolladas hechas de arroz, alga nori y distintos rellenos.",
  },
  SPECIAL: {
    title: "Makis especiales",
    description: "Los especiales de la casa, creaciones únicas del chef.",
  },
  COMBOS: {
    title: "Combinados",
    description: "Selecciones para compartir y descubrir sin complicaciones.",
  },
  DESSERTS: {
    title: "Postres",
    description: "Nuestra selección única de postres.",
  },
};

export function getMainCategoryTitle(main: string): string {
  return mainCategoryInfo[main as MainCategory]?.title ?? main;
}

export function getMainCategoryDescription(main: string): string {
  return mainCategoryInfo[main as MainCategory]?.description ?? "";
}

export function isMainCategory(value: unknown): value is MainCategory {
  return (
    typeof value === "string" &&
    (MAIN_CATEGORIES as string[]).includes(value)
  );
}

export type ResolvedCategoryFilter =
  | { kind: "all" }
  | { kind: "featured" }
  | { kind: "vegan" }
  | { kind: "main"; main: MainCategory }
  | { kind: "invalid" };

export function resolveCategoryFilter(raw?: string): ResolvedCategoryFilter {
  if (raw == null) return { kind: "all" };
  const trimmed = raw.trim();
  if (trimmed === "") return { kind: "invalid" };
  const lower = trimmed.toLowerCase();
  if (lower === "all") return { kind: "all" };
  if (lower === "featured") return { kind: "featured" };
  if (lower === "vegan") return { kind: "vegan" };
  const upper = trimmed.toUpperCase();
  if (isMainCategory(upper)) return { kind: "main", main: upper };
  return { kind: "invalid" };
}

function mainOption(main: MainCategory) {
  return { value: main, label: mainCategoryInfo[main].title };
}

/** Menú de categorías de la carta (spec 014, RF-1, RF-5): «Todos» primero y «Postres» la última. */
export const MAIN_FILTER_OPTIONS: ReadonlyArray<{
  value: "all" | "featured" | "vegan" | MainCategory;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "featured", label: "Destacados" },
  mainOption("STARTERS"),
  mainOption("HOT_KITCHEN"),
  mainOption("SUSHI_CLASSIC"),
  mainOption("MAKIS_ROLLS"),
  mainOption("SPECIAL"),
  { value: "vegan", label: "Veganos" },
  mainOption("COMBOS"),
  mainOption("DESSERTS"),
];
