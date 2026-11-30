"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent, MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { isTextTruncated } from "@/common/utils/text-truncation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shadcn/components/tooltip";

// Línea de la cabecera del panel (spec 012, RF-40 a RF-44; plan §4.8, D13).
// La información emergente solo existe si el texto está recortado; el texto
// completo sigue siempre en el DOM para los lectores de pantalla (RF-44).
export default function TruncatedLine({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const lastPointerTypeRef = useRef<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    // RF-43: ResizeObserver avisa al observar (medición inicial) y cada vez
    // que cambia el ancho disponible (p. ej., al girar el móvil).
    const observer = new ResizeObserver(() => {
      const isTruncated = isTextTruncated(element);
      setTruncated(isTruncated);
      if (!isTruncated) setOpen(false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  const handlePointerDown = (event: PointerEvent<HTMLParagraphElement>) => {
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType !== "touch" || !truncated) return;
    // Evita que Radix cierre la información emergente en el mismo gesto:
    // tocar alterna (RF-40, RF-41).
    event.preventDefault();
    setOpen((current) => !current);
  };

  const handleClick = (event: MouseEvent<HTMLParagraphElement>) => {
    // El clic sintético del toque no debe deshacer la alternancia.
    if (lastPointerTypeRef.current === "touch" && truncated) {
      event.preventDefault();
    }
  };

  return (
    <Tooltip
      open={truncated && open}
      onOpenChange={(value) => setOpen(truncated && value)}
    >
      <TooltipTrigger asChild>
        <p
          ref={ref}
          className={cn("min-w-0 truncate", className)}
          tabIndex={truncated ? 0 : undefined}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          {text}
        </p>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="max-w-[min(20rem,calc(100vw-2rem))] break-all"
      >
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
