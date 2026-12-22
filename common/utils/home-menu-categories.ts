import {
  CATEGORY_ROUTES,
  getCategoryPath,
  type CategoryRouteFilter,
  type CategorySlug,
} from "@/common/mappers/category-route.mapper";
import {
  getProductImageVersion,
  hasProductPhoto,
  resolveProductImageSrc,
  type ProductImageVersions,
} from "@/common/utils/product-image";

export const HOME_MENU_SECTION_ID = "seccion-carta";

export interface HomeMenuCategoryConfig {
  filter: CategoryRouteFilter;
  dishName: string;
  gridSpanClass: string;
  sizes: string;
}

export interface HomeMenuCategoryItem {
  slug: CategorySlug;
  label: string;
  href: string;
  dishName: string;
  src: string | null;
  hasPhoto: boolean;
  gridSpanClass: string;
  sizes: string;
}

const ROW_1_SIZES = "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 310px";
const ROW_2_SIZES = "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 415px";
const COMBOS_SIZES = "(max-width: 639px) 100vw, (max-width: 1023px) 100vw, 415px";

function freezeConfig(entry: HomeMenuCategoryConfig): HomeMenuCategoryConfig {
  return Object.freeze({
    ...entry,
    filter: Object.freeze({ ...entry.filter }),
  });
}

/** Orden fijo de las 7 categorías de «Nuestra carta» en la home (spec 016, RF-2, RF-4, RF-6). */
export const HOME_MENU_CATEGORY_CONFIG: readonly HomeMenuCategoryConfig[] = Object.freeze([
  freezeConfig({
    filter: { kind: "main", main: "STARTERS" },
    dishName: "Ebi Furai",
    gridSpanClass: "lg:col-span-3",
    sizes: ROW_1_SIZES,
  }),
  freezeConfig({
    filter: { kind: "main", main: "HOT_KITCHEN" },
    dishName: "Yakisoba de Pollo",
    gridSpanClass: "lg:col-span-3",
    sizes: ROW_1_SIZES,
  }),
  freezeConfig({
    filter: { kind: "main", main: "SUSHI_CLASSIC" },
    dishName: "Nigiri Salmón",
    gridSpanClass: "lg:col-span-3",
    sizes: ROW_1_SIZES,
  }),
  freezeConfig({
    filter: { kind: "main", main: "MAKIS_ROLLS" },
    dishName: "Alaska",
    gridSpanClass: "lg:col-span-3",
    sizes: ROW_1_SIZES,
  }),
  freezeConfig({
    filter: { kind: "main", main: "SPECIAL" },
    dishName: "Sake Goku",
    gridSpanClass: "lg:col-span-4",
    sizes: ROW_2_SIZES,
  }),
  freezeConfig({
    filter: { kind: "vegan" },
    dishName: "Gunkan Goma Wakame",
    gridSpanClass: "lg:col-span-4",
    sizes: ROW_2_SIZES,
  }),
  freezeConfig({
    filter: { kind: "main", main: "COMBOS" },
    dishName: "Combinado dúo mixto",
    gridSpanClass: "sm:col-span-2 lg:col-span-4",
    sizes: COMBOS_SIZES,
  }),
]);

function sameCategoryFilter(a: CategoryRouteFilter, b: CategoryRouteFilter): boolean {
  if (a.kind === "main" && b.kind === "main") return a.main === b.main;
  return a.kind === b.kind;
}

/**
 * Construye los datos de las 7 tarjetas de categoría de la home reutilizando
 * las rutas canónicas de la carta y el mapa de versiones de Cloudinary.
 * Si la foto no existe en el mapa conocido o falta `cloudName`, devuelve
 * `src: null` y `hasPhoto: false` para mostrar el fondo oscuro sin 404.
 */
export function buildHomeMenuCategoryItems(
  versions: ProductImageVersions | null | undefined,
  cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "",
): HomeMenuCategoryItem[] {
  const cleanCloud = cloudName.trim();

  return HOME_MENU_CATEGORY_CONFIG.map((entry) => {
    const href = getCategoryPath(entry.filter);
    const route = CATEGORY_ROUTES.find((candidate) =>
      sameCategoryFilter(candidate.filter, entry.filter),
    );
    if (!route) {
      throw new Error(`No se encontró ruta para la categoría de la home: ${entry.dishName}`);
    }

    const canRequestPhoto = hasProductPhoto(versions, entry.dishName) && cleanCloud !== "";
    if (!canRequestPhoto) {
      return {
        slug: route.slug,
        label: route.label,
        href,
        dishName: entry.dishName,
        src: null,
        hasPhoto: false,
        gridSpanClass: entry.gridSpanClass,
        sizes: entry.sizes,
      };
    }

    const version = getProductImageVersion(versions, entry.dishName);
    const src = resolveProductImageSrc(entry.dishName, cleanCloud, version);

    return {
      slug: route.slug,
      label: route.label,
      href,
      dishName: entry.dishName,
      src,
      hasPhoto: true,
      gridSpanClass: entry.gridSpanClass,
      sizes: entry.sizes,
    };
  });
}
