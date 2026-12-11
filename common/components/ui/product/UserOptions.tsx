"use client";

import { markFavorite, unmarkFavorite } from "@/lib/server-actions";
import { cn } from "@/lib/utils";
import { HeartPlus, HeartMinus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function UserOptions({
  user,
  product,
  favorite,
  context = "product",
  onRemoved,
}: {
  user: string;
  product: string;
  favorite: boolean;
  // "favorites": botón dentro del panel de favoritos. Ahí la fila se retira
  // al refrescarse la lista, así que el icono no cambia antes (evita el parpadeo).
  context?: "product" | "favorites";
  // Solo en "favorites": avisa de la retirada para quitar la fila al instante.
  onRemoved?: (productId: string) => void;
}) {
  const [isFavorite, setIsFavorite] = useState(favorite);
  const inFavorites = context === "favorites";

  const handleMark = async () => {
    await markFavorite(user, product);
    setIsFavorite(true);
    toast.success("Producto añadido a favoritos");
  };

  const handleUnmark = async () => {
    // Se avisa antes del await: la fila desaparece al instante.
    if (inFavorites && onRemoved) onRemoved(product);
    await unmarkFavorite(user, product);
    if (!inFavorites) setIsFavorite(false);
    toast.success("Producto eliminado de favoritos");
  };

  // En product page quitar mide lo mismo que agregar; en el panel se mantiene size-5.
  const removeSize = inFavorites ? "size-5" : "size-6";

  return (
    <>
      {isFavorite ? (
        <HeartMinus
          className={cn(
            removeSize,
            "opacity-50 hover:cursor-pointer hover:opacity-100 md:size-5"
          )}
          onClick={handleUnmark}
        />
      ) : (
        <HeartPlus
          className="text-red-400 size-6 opacity-50 hover:cursor-pointer hover:opacity-100 md:size-5"
          onClick={handleMark}
        />
      )}
    </>
  );
}
