import ProductPage from "@/common/components/pages/product/ProductPage";
import SkeletonCards from "@/common/components/skeletons/SkeletonCards";
import JsonLd from "@/common/components/JsonLd";
import { productJsonLd } from "@/lib/schema";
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
  searchParams: Promise<{
    category?: string;
    name?: string;
    allergens?: string[];
    page?: string;
  }>;
}) {
  const { category, name, allergens, page } = await searchParams;

  return (
    <section>
      <JsonLd data={productJsonLd} />
      <Suspense
        fallback={<SkeletonCards />}
        key={`${name}-${category}-${allergens}-${page}`}
      >
        <ProductPage
          category={category}
          name={name}
          allergens={allergens}
          page={page ? parseInt(page) : 0}
        />
      </Suspense>
    </section>
  );
}
