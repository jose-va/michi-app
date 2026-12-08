"use client";

import { startTransition, useOptimistic, useRef, type KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  getSubcategoryChips,
  hasSubcategoryChips,
} from "@/common/mappers/subcategory.mapper";
import {
  buildProductHref,
  decideChipPress,
  parseProductQuery,
  resolveSelectedChip,
  type ProductQuery,
} from "@/common/utils/product-query";
import { getNextChipIndex } from "@/common/utils/listing-focus";

/**
 * Tira de chips de subcategoría (spec 013). Radiogroup propio con activación
 * manual: Tab entra en el chip elegido, flechas/Inicio/Fin solo mueven el foco
 * y Espacio/Intro (clic nativo del botón) eligen (RF-8, RF-11, D-2).
 */
export default function SubcategoryChips() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = parseProductQuery(searchParams);

  // El chip pulsado se marca al momento y vuelve solo a la dirección real al
  // acabar la transición; la última elección gana (RF-28, D-3).
  const [optimistic, setOptimistic] = useOptimistic<ProductQuery, ProductQuery>(
    query,
    (_current, next) => next,
  );
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (query.category.kind !== "main" || !hasSubcategoryChips(query.category.main)) {
    return null;
  }

  const chips = getSubcategoryChips(query.category.main);
  const checked = resolveSelectedChip(optimistic, query, chips);

  function handlePress(value: string) {
    const next = decideChipPress(optimistic, value);
    if (!next) return;
    startTransition(() => {
      setOptimistic(next);
      router.replace(buildProductHref(pathname, next), { scroll: false });
    });
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    const target = getNextChipIndex(index, event.key, chips.length);
    if (target === null) return;
    event.preventDefault();
    chipRefs.current[target]?.focus({ preventScroll: true });
  }

  // Al recibir el foco (Tab, flechas, Inicio/Fin) la tira se desplaza lo justo
  // para ver el chip entero, sin animación (RF-10, RNF-5).
  function revealChip(button: HTMLButtonElement) {
    button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }

  return (
    <>
      <div aria-hidden="true" className="h-5 w-px shrink-0 bg-white/15 md:mt-3" />
      <div
        role="radiogroup"
        aria-label="Subcategorías"
        className="flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto p-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_88%,transparent)] md:flex-wrap md:overflow-visible md:pr-1 md:[mask-image:none]"
      >
        {chips.map((chip, index) => {
          const isChecked = chip.value === checked;
          return (
            <button
              key={chip.value}
              ref={(element) => {
                chipRefs.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-posinset={index + 1}
              aria-setsize={chips.length}
              tabIndex={isChecked ? 0 : -1}
              onClick={() => handlePress(chip.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onFocus={(event) => revealChip(event.currentTarget)}
              className={cn(
                "inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-950/90 px-4 text-sm font-medium whitespace-nowrap text-zinc-200 shadow-lg backdrop-blur-md transition-colors motion-reduce:transition-none hover:bg-zinc-900 hover:text-white md:min-h-9",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                "aria-checked:border-primary aria-checked:bg-primary aria-checked:font-semibold aria-checked:text-primary-foreground aria-checked:hover:bg-primary aria-checked:hover:text-primary-foreground aria-checked:hover:brightness-110",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
