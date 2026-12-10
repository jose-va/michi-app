"use client";

import { Product } from "@/common/types/product.types";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/card";
import TapTooltip from "@/common/components/ui/TapTooltip";
import { Badge } from "@/shadcn/components/badge";
import Image from "next/image";
import { Crown, Leaf } from "lucide-react";
import {
  isInactiveProduct,
  normalizeFeatured,
  normalizeVegan,
} from "@/common/utils/product-featured";
import { useEffect, useState } from "react";
import {
  getAllergenIcon,
  getAllergenTitle,
} from "../../../mappers/allergen.mapper";
import { getCategoryBadge } from "@/common/mappers/badge.mapper";
import { getCategoryTitle } from "@/common/mappers/category.mapper";
import { getProductImageSrc } from "@/common/utils/product-image";
import { syncProductImageVersion } from "@/common/utils/product-image-versions";
import { formatPriceES } from "@/common/utils/product-price";

import { useUser } from "../../provider/UserProvider";
import { cn } from "@/lib/utils";
import AdminOptions from "./AdminOptions";
import UserOptions from "./UserOptions";
import { ImageZoom } from "../ImageZoom";
import InactiveProductBadge from "./InactiveProductBadge";

export default function ProductCard({
  product,
  index,
  imageVersion,
  hasPhoto,
}: {
  product: Product;
  index: number;
  imageVersion?: string;
  hasPhoto: boolean;
}) {
  const user = useUser();
  const [imageFailed, setImageFailed] = useState(false);
  // Sin foto conocida no se pide la imagen: se usa la variante sin foto.
  const showPhoto = hasPhoto && !imageFailed;

  useEffect(() => {
    syncProductImageVersion(product.name, imageVersion, hasPhoto);
  }, [product.name, imageVersion, hasPhoto]);
  const favoriteProducts =
    user?.role === "ROLE_USER" ? user.favoriteProducts : [];
  const isFeatured = normalizeFeatured(product.featured);
  const isVegan = normalizeVegan(product.vegan);
  // Con las dos marcas solo se muestra la de destacado.
  const showVegan = isVegan && !isFeatured;
  const isInactive = isInactiveProduct(product);
  const featuredIcon = (
    <TapTooltip content="Producto destacado">
      <span
        title="Producto destacado"
        className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-amber-300/90 text-amber-800 shadow-sm ring-1 ring-amber-400/70 backdrop-blur-md"
      >
        <Crown
          role="img"
          aria-label="Producto destacado"
          className="size-4 fill-amber-600/25 stroke-2"
        />
      </span>
    </TapTooltip>
  );
  const veganIcon = (
    <TapTooltip content="Producto vegano">
      <span
        role="img"
        aria-label="Producto vegano"
        title="Producto vegano"
        className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-green-100 to-green-300/90 text-green-800 shadow-sm ring-1 ring-green-400/70 backdrop-blur-md"
      >
        <Leaf
          aria-hidden="true"
          className="size-4 fill-green-600/25 stroke-2"
        />
      </span>
    </TapTooltip>
  );
  const formatted = formatPriceES(product.price);
  const priceBadge = () =>
    formatted ? (
      <Badge
        variant="secondary"
        className="bg-yellow-400 font-semibold text-yellow-950"
        aria-label={`Precio ${formatted}`}
      >
        {formatted}
      </Badge>
    ) : null;
  return (
    <div
      className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
      style={{
        animationDelay: `${index * 100}ms`,
        animationFillMode: "forwards",
      }}
    >
      <Card
        className={cn(
          "black-glassmorphism hover:shadow-4xl relative mt-4 h-full rounded-lg border duration-500 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none",
          showPhoto && "pt-0",
          isInactive && "opacity-60 grayscale"
        )}
      >
        {!showPhoto ? (
          <div className="flex flex-wrap items-center gap-2 px-4">
            <Badge className={getCategoryBadge(product.category)}>
              {getCategoryTitle(product.category)}
            </Badge>
            {isInactive && <InactiveProductBadge />}
            {isFeatured && featuredIcon}
            {showVegan && veganIcon}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-t-lg">
            <ImageZoom
              src={getProductImageSrc(product.name, imageVersion)}
              alt={`Fotografía de ${product.name}`}
              width={400}
              height={225}
              className="h-44 w-full object-cover"
              onError={() => setImageFailed(true)}
            />
            <div className="absolute top-2 left-2 flex max-w-[calc(100%-3.5rem)] flex-wrap items-center gap-1.5">
              <Badge
                className={cn("shadow-lg", getCategoryBadge(product.category))}
              >
                {getCategoryTitle(product.category)}
              </Badge>
              {isInactive && <InactiveProductBadge />}
            </div>
            {isFeatured && (
              <span className="absolute top-2 right-2 drop-shadow-[0_0_2px_rgba(0,0,0,0.9)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
                {featuredIcon}
              </span>
            )}
            {showVegan && (
              <span className="absolute top-2 right-2 drop-shadow-[0_0_2px_rgba(0,0,0,0.9)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
                {veganIcon}
              </span>
            )}
          </div>
        )}
        <CardHeader>
          <CardTitle className="text-sm">{product.name}</CardTitle>
          {(formatted || product.pieces > 0) && (
            <div className="mt-1 flex flex-wrap items-center gap-3">
              {priceBadge()}
              {product.pieces > 0 && (
                <span
                  className={cn(
                    "text-sm font-medium",
                    formatted && "border-l border-white/30 pl-3"
                  )}
                >
                  {product.pieces == 1
                    ? `${product.pieces.toString()} pieza`
                    : `${product.pieces.toString()} piezas`}
                </span>
              )}
            </div>
          )}
          <CardAction className="flex items-center justify-center gap-3 md:gap-2">
            {user?.role === "ROLE_ADMIN" && <AdminOptions product={product} />}
            {user?.role === "ROLE_USER" && (
              <UserOptions
                user={user.id}
                product={product.id ?? ""}
                favorite={favoriteProducts.includes(product.id ?? "")}
              />
            )}
          </CardAction>
        </CardHeader>
        <CardContent className="flex-1 font-normal">
          {product.description?.trim() && (
            <p className="text-pretty">{product.description}</p>
          )}
          <div className="mt-3 first:mt-0">
            {product.allergens?.length ? (
              <div className="flex min-h-[25px] items-center gap-1">
                {product.allergens.map((allergen) => (
                  <TapTooltip
                    key={allergen}
                    content={getAllergenTitle(allergen)}
                    contentClassName="capitalize"
                  >
                    <Image
                      src={getAllergenIcon(allergen)}
                      alt={allergen}
                      width={25}
                      height={25}
                      className="size-[25px]"
                    />
                  </TapTooltip>
                ))}
              </div>
            ) : (
              <p className="flex min-h-[25px] items-center text-xs font-medium text-zinc-400">
                Este plato no contiene alérgenos
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
