"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { isTextTruncated } from "@/common/utils/text-truncation";
import TapTooltip from "@/common/components/ui/TapTooltip";

// Línea de la cabecera del panel (spec 012, RF-40 a RF-44; plan §4.8, D13).
// La información emergente solo existe si el texto está recortado; el texto
// completo sigue siempre en el DOM para los lectores de pantalla (RF-44).
// El toque alterna (RF-40, RF-41) mediante `TapTooltip`.
export default function TruncatedLine({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [truncated, setTruncated] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    // RF-43: ResizeObserver avisa al observar (medición inicial) y cada vez
    // que cambia el ancho disponible (p. ej., al girar el móvil).
    const observer = new ResizeObserver(() => {
      setTruncated(isTextTruncated(element));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  return (
    <TapTooltip
      content={text}
      side="bottom"
      contentClassName="break-all"
      disabled={!truncated}
    >
      <p
        ref={ref}
        className={cn("min-w-0 truncate", className)}
        tabIndex={truncated ? 0 : undefined}
      >
        {text}
      </p>
    </TapTooltip>
  );
}
