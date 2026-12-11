"use client";

// Lista de favoritos del panel. El servidor (UserProfileTabs) pasa los datos
// ya resueltos; aquí se mantiene una copia en estado para que una fila
// retirada desaparezca al instante. useState no se actualiza solo: si la
// prop cambia tras revalidar, la copia se sincroniza con ella.
import { useState } from "react";
import type { Product } from "@/common/types/product.types";
import { getCategoryBadge } from "@/common/mappers/badge.mapper";
import { getCategoryTitle } from "@/common/mappers/category.mapper";
import { removeFavoriteProduct } from "@/common/utils/profile-favorites";
import { cn } from "@/lib/utils";
import { Badge } from "@/shadcn/components/badge";
import UserOptions from "@/common/components/ui/product/UserOptions";
import FavoriteProductPhoto from "./FavoriteProductPhoto";

export type FavoriteEntry = {
  product: Product;
  imageVersion?: string;
  hasPhoto: boolean;
};

function FavoriteDetail({
  product,
  userId,
  imageVersion,
  hasPhoto,
  onRemoved,
}: {
  product: Product;
  userId: string;
  imageVersion?: string;
  hasPhoto: boolean;
  onRemoved: (productId: string) => void;
}) {
  return (
    <li className="flex min-w-0 items-center gap-3">
      <FavoriteProductPhoto
        name={product.name}
        version={imageVersion}
        hasPhoto={hasPhoto}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 items-baseline gap-1.5">
          <p className="font-sm truncate">{product.name}</p>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <p className="text-muted-foreground min-w-0 flex-1 truncate text-sm">
            {product.japaneseName}
          </p>
          <Badge
            className={cn(
              "mr-1 px-2 py-0 text-[10px]",
              getCategoryBadge(product.category)
            )}
          >
            {getCategoryTitle(product.category)}
          </Badge>
        </div>
      </div>
      <span className="shrink-0 -translate-y-2.5">
        <UserOptions
          user={userId}
          product={product.id ?? ""}
          // resolveFavoriteProducts solo devuelve favoritos del usuario.
          favorite
          context="favorites"
          onRemoved={onRemoved}
        />
      </span>
    </li>
  );
}

export default function FavoriteList({
  userId,
  initialFavorites,
}: {
  userId: string;
  initialFavorites: FavoriteEntry[];
}) {
  const [items, setItems] = useState(initialFavorites);
  // Última prop recibida: si el servidor manda una lista nueva, se adopta.
  const [source, setSource] = useState(initialFavorites);
  if (initialFavorites !== source) {
    setSource(initialFavorites);
    setItems(initialFavorites);
  }

  const handleRemoved = (productId: string) => {
    setItems((current) => removeFavoriteProduct(current, productId));
  };

  if (items.length === 0) {
    return <p className="text-michi-aqua">No tienes productos favoritos</p>;
  }

  return (
    <ul className="flex min-w-0 flex-col gap-5">
      {items.map(({ product, imageVersion, hasPhoto }) => (
        <FavoriteDetail
          key={`${product.id ?? product.name}-${imageVersion ?? ""}-${hasPhoto}`}
          product={product}
          userId={userId}
          imageVersion={imageVersion}
          hasPhoto={hasPhoto}
          onRemoved={handleRemoved}
        />
      ))}
    </ul>
  );
}
