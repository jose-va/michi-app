import type { User } from "@/common/types/user.types";
import type { Product } from "@/common/types/product.types";
import { ReservationService } from "@/service/ReservationService";
import { ProductService } from "@/service/ProductService";
import { getTodayKey } from "@/common/utils/profile-day";
import { resolveFavoriteProducts } from "@/common/utils/profile-favorites";
import {
  getProductImageVersion,
  hasProductPhoto,
} from "@/common/utils/product-image";
import { fetchCloudinaryProductImageVersions } from "@/lib/cloudinary-product-images";
import { Separator } from "@/shadcn/components/separator";
import { SheetClose } from "@/shadcn/components/sheet";
import { Badge } from "@/shadcn/components/badge";
import { getCategoryBadge } from "@/common/mappers/badge.mapper";
import { getCategoryTitle } from "@/common/mappers/category.mapper";
import { cn } from "@/lib/utils";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shadcn/components/tabs";
import { CalendarSearch, BowlChopsticks } from "lucide-react";
import Link from "next/link";
import UserOptions from "@/common/components/ui/product/UserOptions";
import FavoriteProductPhoto from "./FavoriteProductPhoto";
import UserReservationsByDay from "./UserReservationsByDay";

function FavoriteDetail({
  product,
  user,
  imageVersion,
  hasPhoto,
}: {
  product: Product;
  user: User;
  imageVersion?: string;
  hasPhoto: boolean;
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
          user={user.id}
          product={product.id ?? ""}
          favorite={user.favoriteProducts.includes(product.id ?? "")}
        />
      </span>
    </li>
  );
}

export default async function UserProfileTabs({ user }: { user: User }) {
  const today = getTodayKey(new Date(), "Europe/Madrid");
  const [reservations, products, imageVersions] = await Promise.all([
    ReservationService.getMyReservations(today),
    ProductService.all(),
    fetchCloudinaryProductImageVersions(),
  ]);
  const favorites = resolveFavoriteProducts(products, user.favoriteProducts);

  return (
    <Tabs defaultValue="mi-reserva" className="flex min-w-0 flex-col gap-2">
      <TabsList variant="line" className="mb-2">
        <TabsTrigger value="mi-reserva">Mi reserva</TabsTrigger>
        <TabsTrigger value="favoritos">Favoritos</TabsTrigger>
      </TabsList>
      <TabsContent value="mi-reserva">
        <UserReservationsByDay
          today={today}
          initialDate={today}
          initialReservations={reservations}
        />

        <nav className="mt-4 flex flex-col gap-4">
          <Separator />
          <div className="flex items-center gap-2 text-zinc-300 transition-colors hover:scale-101 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <CalendarSearch className="size-4" />
            <SheetClose asChild>
              <Link href="/reservation/preview">Nueva reserva</Link>
            </SheetClose>
          </div>
          <Separator />
        </nav>
      </TabsContent>
      <TabsContent value="favoritos">
        {favorites.length === 0 ? (
          <p className="text-michi-aqua">No tienes productos favoritos</p>
        ) : (
          <ul className="flex min-w-0 flex-col gap-5">
            {favorites.map((product) => {
              const imageVersion = getProductImageVersion(
                imageVersions,
                product.name
              );
              const hasPhoto = hasProductPhoto(
                imageVersions,
                product.name
              );
              return (
                <FavoriteDetail
                  key={`${product.id ?? product.name}-${imageVersion ?? ""}-${hasPhoto}`}
                  product={product}
                  user={user}
                  imageVersion={imageVersion}
                  hasPhoto={hasPhoto}
                />
              );
            })}
          </ul>
        )}
        <nav className="mt-4 flex flex-col gap-4">
          <Separator />
          <div className="flex items-center gap-2 text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <BowlChopsticks className="size-4" />
            <SheetClose asChild>
              <Link href="/product">Ver todos los productos</Link>
            </SheetClose>
          </div>
          <Separator />
        </nav>
      </TabsContent>
    </Tabs>
  );
}
