import ProductPage from "@/common/components/pages/product/ProductPage";
import SkeletonCards from "@/common/components/skeletons/SkeletonCards";
import JsonLd from "@/common/components/JsonLd";
import { productJsonLd } from "@/lib/schema";
import {
  getProductQueryKey,
  parseProductQuery,
  toSearchParamsReader,
} from "@/common/utils/product-query";
import {
  PRODUCT_DESCRIPTION,
  PRODUCT_TITLE,
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";
import { Suspense } from "react";

// openGraph y twitter reemplazan los del layout: se repiten sus datos comunes.
export const metadata: Metadata = {
  title: PRODUCT_TITLE,
  description: PRODUCT_DESCRIPTION,
  alternates: {
    canonical: "/product",
  },
  openGraph: {
    ...sharedOpenGraph,
    title: withSiteName(PRODUCT_TITLE),
    description: PRODUCT_DESCRIPTION,
    url: "/product",
  },
  twitter: {
    ...sharedTwitter,
    title: withSiteName(PRODUCT_TITLE),
    description: PRODUCT_DESCRIPTION,
  },
};

export default async function ProductDashboard({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Interpretación única de la consulta (RF-17); la clave canónica decide
  // cuándo se vuelve a mostrar el esqueleto (RF-22).
  const query = parseProductQuery(toSearchParamsReader(await searchParams));
  const queryKey = getProductQueryKey(query);

  return (
    <section>
      <JsonLd data={productJsonLd} />
      <Suspense fallback={<SkeletonCards />} key={queryKey}>
        <ProductPage query={query} queryKey={queryKey} />
      </Suspense>
    </section>
  );
}
