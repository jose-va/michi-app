import JsonLd from "@/common/components/JsonLd";
import ProductRoute from "@/common/components/pages/product/ProductRoute";
import { categoryJsonLd } from "@/lib/schema";
import { findCategoryRoute } from "@/common/mappers/category-route.mapper";
import { parseProductQuery, toSearchParamsReader } from "@/common/utils/product-query";
import { categoryPageMetadata } from "@/lib/shared-metadata";
import { Metadata } from "next";
import { notFound } from "next/navigation";

// Sin generateStaticParams ni dynamicParams = false (plan 014 D-4): el slug se
// acepta en mayúsculas y codificado (`/product/MAKI-ROLLS`, `maki%2Drolls`).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const route = findCategoryRoute((await params).category);
  if (!route) notFound();
  // Canónica, título y og:url salen del slug de la tabla, no del segmento ni
  // de la consulta (RF-25, RF-26, RF-33).
  return categoryPageMetadata(route.slug);
}

export default async function CategoryProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Slug desconocido → 404 real, decidido antes de cualquier `Suspense`
  // (spec 014, RF-4; plan §4).
  const route = findCategoryRoute((await params).category);
  if (!route) notFound();

  // Manda la ruta: `category` de la consulta se ignora (RF-14, RF-16).
  const query = parseProductQuery(route.filter, toSearchParamsReader(await searchParams));

  return (
    <section>
      {/* Página web y migas de la categoría (RF-28), solo con slug válido. */}
      <JsonLd data={categoryJsonLd(route.slug)} />
      <ProductRoute query={query} />
    </section>
  );
}
