"use client";

import {
  startTransition,
  useOptimistic,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  getSubcategoryChips,
  hasSubcategoryChips,
} from "@/common/mappers/subcategory.mapper";
import { useProductQuery } from "@/common/hooks/use-product-query";
import {
  buildProductHref,
  decideChipPress,
  getSelectedChip,
  resolveChipBase,
  type ProductQuery,
} from "@/common/utils/product-query";
import { getChipTabStop, getNextChipIndex } from "@/common/utils/listing-focus";
import SubcategoryChipsView from "@/common/components/layout/product/SubcategoryChipsView";

/**
 * Tira de chips de subcategoría (spec 014, RF-37 a RF-41): botones conmutables
 * sin «Todas», como mucho uno elegido. Una parada de Tab que sigue al chip
 * enfocado; flechas/Inicio/Fin solo mueven el foco y Espacio/Intro (clic
 * nativo del botón) conmutan.
 */
export default function SubcategoryChips() {
  const router = useRouter();
  const query = useProductQuery();

  // El nuevo estado (elegido o ninguno) se ve al momento y vuelve a la
  // dirección real al acabar la transición; gana la última pulsación (RF-40).
  const [optimistic, setOptimistic] = useOptimistic<ProductQuery, ProductQuery>(
    query,
    (_current, next) => next,
  );
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (query.category.kind !== "main" || !hasSubcategoryChips(query.category.main)) {
    return null;
  }

  const chips = getSubcategoryChips(query.category.main);
  const base = resolveChipBase(optimistic, query, chips);
  const selected = getSelectedChip(base);
  const selectedIndex = chips.findIndex((chip) => chip.value === selected);
  const tabStop = getChipTabStop(chips.length, selectedIndex, focusedIndex);

  function handlePress(value: string) {
    const next = decideChipPress(base, value);
    startTransition(() => {
      setOptimistic(next);
      router.replace(buildProductHref(next), { scroll: false });
    });
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    const target = getNextChipIndex(index, event.key, chips.length);
    if (target === null) return;
    event.preventDefault();
    chipRefs.current[target]?.focus({ preventScroll: true });
  }

  // Al recibir el foco (Tab, flechas, Inicio/Fin) la parada de Tab pasa a ese
  // chip y la tira se desplaza lo justo para verlo entero, sin animación (CL-51).
  function handleFocus(index: number, event: FocusEvent<HTMLButtonElement>) {
    setFocusedIndex(index);
    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }

  // Al salir el foco del grupo, la parada vuelve al chip elegido o al primero.
  function handleGroupBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setFocusedIndex(null);
  }

  return (
    <SubcategoryChipsView
      chips={chips}
      selected={selected}
      tabStop={tabStop}
      onPress={handlePress}
      onChipKeyDown={handleKeyDown}
      onChipFocus={handleFocus}
      onGroupBlur={handleGroupBlur}
      setChipRef={(index, element) => {
        chipRefs.current[index] = element;
      }}
    />
  );
}
