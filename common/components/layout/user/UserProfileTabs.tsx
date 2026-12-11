import type { User } from "@/common/types/user.types";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shadcn/components/tabs";
import { CalendarSearch, BowlChopsticks } from "lucide-react";
import Link from "next/link";
import FavoriteList from "./FavoriteList";
import UserReservationsByDay from "./UserReservationsByDay";

export default async function UserProfileTabs({ user }: { user: User }) {
  const today = getTodayKey(new Date(), "Europe/Madrid");
  const [reservations, products, imageVersions] = await Promise.all([
    ReservationService.getMyReservations(today),
    ProductService.all(),
    fetchCloudinaryProductImageVersions(),
  ]);
  const favorites = resolveFavoriteProducts(products, user.favoriteProducts).map(
    (product) => ({
      product,
      imageVersion: getProductImageVersion(imageVersions, product.name),
      hasPhoto: hasProductPhoto(imageVersions, product.name),
    }),
  );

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
        <FavoriteList userId={user.id} initialFavorites={favorites} />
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
