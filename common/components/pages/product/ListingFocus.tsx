"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { paginationIntent } from "@/common/utils/listing-focus";

/**
 * Contenedor del resultado del listado (RF-23, RNF-5). Al montarse consume la
 * intención de paginación (siempre la borra); solo si era para esta consulta
 * sube la vista sin animación y lleva el foco al h2 o al título del estado
 * vacío (`[data-listing-focus]`) o, si no hay, a la región. La región es
 * enfocable por programa (`tabIndex={-1}`), sin parada de Tab.
 */
export function ListingFocus({
  queryKey,
  regionLabel,
  children,
}: {
  queryKey: string;
  regionLabel?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const setRoot = (element: HTMLElement | null) => {
    rootRef.current = element;
  };

  useEffect(() => {
    if (!paginationIntent.consume(queryKey)) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const root = rootRef.current;
    if (!root) return;
    const target = root.querySelector<HTMLElement>("[data-listing-focus]") ?? (regionLabel ? root : null);
    target?.focus({ preventScroll: true });
  }, [queryKey, regionLabel]);

  if (regionLabel) {
    return (
      <section ref={setRoot} aria-label={regionLabel} tabIndex={-1}>
        {children}
      </section>
    );
  }

  return <div ref={setRoot}>{children}</div>;
}
