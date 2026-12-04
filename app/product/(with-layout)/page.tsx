import ProductPage from "@/common/components/pages/product/ProductPage";
import SkeletonCards from "@/common/components/skeletons/SkeletonCards";
import {
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";
import { Suspense } from "react";

const PRODUCT_TITLE = "Carta de sushi con precios y alérgenos";
const PRODUCT_DESCRIPTION =
  "¿Qué pedir en Michi Sushi? Carta completa con precios: rolls, nigiris, makis especiales y platos calientes.";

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
