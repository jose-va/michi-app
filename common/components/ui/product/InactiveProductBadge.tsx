import { Badge } from "@/shadcn/components/badge";

/**
 * Etiqueta «Inactivo» de la tarjeta de producto. Neutra y de alto contraste
 * porque la tarjeta inactiva va en escala de grises.
 */
export default function InactiveProductBadge() {
  return (
    <Badge className="border-white/70 bg-zinc-950/90 font-semibold text-white shadow-lg">
      <span className="sr-only">Producto </span>Inactivo
    </Badge>
  );
}
