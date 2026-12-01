"use client";

import { useRef, useState } from "react";
import type { MouseEvent, PointerEvent, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shadcn/components/tooltip";

// Información emergente que también funciona con el dedo (spec 012, plan
// §4.8, D13). El `Tooltip` de Radix sin controlar se cierra con el clic que el
// navegador genera tras el toque; aquí el toque alterna el estado y ese clic se
// cancela. Ratón y teclado siguen con el comportamiento normal de Radix.
// No monta proveedor propio: lo aporta el contenedor (PageMenu, ProfileHeader).
export default function TapTooltip({
  children,
  content,
  side,
  contentClassName,
  disabled = false,
}: {
  /** Elemento disparador; recibe los eventos vía `asChild`. */
  children: ReactElement;
  content: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  contentClassName?: string;
  /** Sin información emergente (p. ej., texto no recortado). */
  disabled?: boolean;
}) {
  const lastPointerTypeRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);

  // Al desactivarse, olvida el estado abierto para no reabrirse solo.
  if (disabled && open) setOpen(false);

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType !== "touch" || disabled) return;
    // Evita que Radix cierre la información emergente en el mismo gesto:
    // tocar alterna.
    event.preventDefault();
    setOpen((current) => !current);
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    // El clic sintético del toque no debe deshacer la alternancia.
    if (lastPointerTypeRef.current === "touch" && !disabled) {
      event.preventDefault();
    }
  };

  return (
    <Tooltip
      open={!disabled && open}
      onOpenChange={(value) => setOpen(!disabled && value)}
    >
      <TooltipTrigger
        asChild
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        side={side}
        className={cn(
          "max-w-[min(20rem,calc(100vw-2rem))]",
          contentClassName
        )}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}
