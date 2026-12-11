import { ProductService } from "@/service/ProductService";
import { loadProductListing, type ProductListingSource } from "@/common/utils/product-listing";
import type { ProductQuery } from "@/common/utils/product-query";
import {
  getProductImageVersion,
  hasProductPhoto,
} from "@/common/utils/product-image";
import { fetchCloudinaryProductImageVersions } from "@/lib/cloudinary-product-images";
import ProductCard from "../../ui/product/ProductCard";
import { ProductPagination } from "../../ui/product/ProductPagination";
import { ProductEmpty } from "../../ui/product/ProductEmpty";
import { ListingFocus } from "./ListingFocus";

// Envoltorio de ProductService: las funciones flecha conservan el `this` de los métodos estáticos.
const productListingSource: ProductListingSource = {
  searchProducts: (params) => ProductService.searchProducts(params),
  getFeaturedProducts: (params) => ProductService.getFeaturedProducts(params),
  getVeganProducts: (params) => ProductService.getVeganProducts(params),
  getProducts: (page) => ProductService.getProducts(page),
};

export default async function ProductPage({
  query,
  queryKey,
  size,
}: {
  query: ProductQuery;
  queryKey: string;
  size?: number;
}) {
  const [view, imageVersions] = await Promise.all([
    loadProductListing(query, productListingSource, size),
    fetchCloudinaryProductImageVersions(),
  ]);

  if (view.kind === "empty") {
    return (
      <ListingFocus queryKey={queryKey}>
        <ProductEmpty />
      </ListingFocus>
    );
  }

  return (
    <ListingFocus queryKey={queryKey} regionLabel={view.regionLabel}>
      {view.title ? (
        <h2 tabIndex={-1} data-listing-focus className="font-editorial categoria-titulo text-2xl font-normal md:text-3xl">{view.title}</h2>
      ) : null}
      {view.description ? (
        <p className="mt-4 mb-2 ml-2 text-base text-zinc-300">{view.description}</p>
      ) : null}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {view.page.content.map((product, index) => {
          const imageVersion = getProductImageVersion(
            imageVersions,
            product.name
          );
          const hasPhoto = hasProductPhoto(
            imageVersions,
            product.name
          );
          return (
            <ProductCard
              key={`${product.id ?? product.name}-${imageVersion ?? ""}-${hasPhoto}`}
              product={{ ...product }}
              index={index}
              imageVersion={imageVersion}
              hasPhoto={hasPhoto}
            />
          );
        })}
      </div>
      <ProductPagination currentPage={view.page.number} totalPages={view.page.totalPages} />
    </ListingFocus>
  );
}
