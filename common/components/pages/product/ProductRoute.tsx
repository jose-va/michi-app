import { Suspense } from "react";
import ProductPage from "@/common/components/pages/product/ProductPage";
import SkeletonCards from "@/common/components/skeletons/SkeletonCards";
import { getProductQueryKey, type ProductQuery } from "@/common/utils/product-query";

/**
 * Resultados de una ruta de la carta (`/product` y `/product/<slug>`, spec 014
 * RF-2, RF-3, RF-24): solo el listado muestra el esqueleto; la clave canónica
 * decide cuándo vuelve a mostrarse (spec 013, RF-22). Las páginas deciden la
 * redirección y el 404 antes de pintar este componente (plan 014 §4).
 */
export default function ProductRoute({ query }: { query: ProductQuery }) {
  const queryKey = getProductQueryKey(query);
  return (
    <Suspense fallback={<SkeletonCards />} key={queryKey}>
      <ProductPage query={query} queryKey={queryKey} />
    </Suspense>
  );
}
