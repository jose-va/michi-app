"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { parseProductLocation, type ProductQuery } from "@/common/utils/product-query";

/**
 * Consulta normalizada de la carta para los controles cliente: la categoría
 * sale de la ruta y el resto de la consulta (spec 014, RF-12, RF-16).
 */
export function useProductQuery(): ProductQuery {
  return parseProductLocation(usePathname(), useSearchParams());
}
