"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { useProductQuery } from "@/common/hooks/use-product-query";
import {
  buildProductHref,
  decideCategoryPress,
  getCategoryMenuItems,
  type CategoryMenuItem,
} from "@/common/utils/product-query";
import { isPlainClick } from "@/common/utils/plain-click";
import CategoryMenuView from "@/common/components/layout/product/CategoryMenuView";

/**
 * Menú de categorías de la carta (spec 014, RF-5 a RF-7, RF-23, RF-35, RF-36):
 * enlaces reales; el clic normal navega con `replace` sin desplazar y deja el
 * foco en el botón; con modificadores actúa el navegador.
 */
export const CategoryMenu = () => {
  const router = useRouter();
  const query = useProductQuery();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const items = getCategoryMenuItems(query);

  // Clic o toque fuera cierra sin mover el foco ni navegar (CL-44).
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && containerRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [open]);

  function handleItemClick(item: CategoryMenuItem, event: MouseEvent<HTMLAnchorElement>) {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    // Antes de plegar, para que el foco no se pierda en un enlace oculto.
    triggerRef.current?.focus();
    setOpen(false);
    // «Todos» marcado no navega; el destino coincide con `item.href`.
    const next = decideCategoryPress(query, item.value);
    if (next === null) return;
    router.replace(buildProductHref(next), { scroll: false });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  // Salir del menú con Tab o Mayús+Tab lo cierra (sin trampa de foco).
  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next === null || containerRef.current?.contains(next)) return;
    setOpen(false);
  }

  return (
    <CategoryMenuView
      items={items}
      open={open}
      onOpenChange={setOpen}
      onItemClick={handleItemClick}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      triggerRef={triggerRef}
      containerRef={containerRef}
    />
  );
};
