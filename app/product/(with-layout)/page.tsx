import ProductRoute from "@/common/components/pages/product/ProductRoute";
import JsonLd from "@/common/components/JsonLd";
import { productJsonLd } from "@/lib/schema";
import {
  parseProductQuery,
  resolveLegacyProductRedirect,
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
import { permanentRedirect } from "next/navigation";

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
  const params = toSearchParamsReader(await searchParams);

  // Direcciones antiguas con `category` (spec 014, RF-18 a RF-21): 308 con
  // `Location` relativa, decidido antes de cualquier `Suspense` para que el
  // estado HTTP sea real (sin `loading.tsx` por encima, plan §4).
  const legacyTarget = resolveLegacyProductRedirect(params);
  if (legacyTarget !== null) permanentRedirect(legacyTarget);

  // La carta general es «Todos» (spec 014, RF-3).
  const query = parseProductQuery({ kind: "all" }, params);

  return (
    <section>
      <JsonLd data={productJsonLd} />
      <ProductRoute query={query} />
    </section>
  );
}
