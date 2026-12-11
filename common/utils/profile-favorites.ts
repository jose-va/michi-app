import type { Product } from "../types/product.types";

export function resolveFavoriteProducts(
  allProducts: Product[],
  favoriteIds: string[],
): Product[] {
  return allProducts.filter(
    (product) => product.id !== undefined && favoriteIds.includes(product.id),
  );
}

// Quita de la copia de favoritos el producto retirado (la fila desaparece al
// instante, sin esperar al refresco del servidor).
export function removeFavoriteProduct<T extends { product: Product }>(
  items: T[],
  productId: string,
): T[] {
  return items.filter((item) => item.product.id !== productId);
}
