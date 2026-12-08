"use client";

import { WheatOff } from "lucide-react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import {
  buildProductHref,
  parseProductQuery,
  withAllergens,
} from "@/common/utils/product-query";
import AllergenPicker from "@/common/components/layout/product/AllergenPicker";

export default function AllergenSelect() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const query = parseProductQuery(searchParams);
  const selected = query.allergens;
  const activeCount = selected.length;
  const hasActive = activeCount > 0;

  // Conserva la subcategoría y vuelve a la página 1, sin añadir historial ni
  // desplazar la vista (RF-16, RF-19, RF-24).
  const handleChange = (list: string[]) => {
    const next = withAllergens(query, list);
    router.replace(buildProductHref(pathname, next), { scroll: false });
  };

  return (
    <AllergenPicker
      value={selected}
      onChange={handleChange}
      className="shrink-0"
      triggerAriaLabel="Filtrar alérgenos"
      triggerTooltip="Filtrar alérgenos"
      triggerClassName="filter-input relative h-10 w-10 shrink-0 justify-center p-0! text-zinc-200!"
      triggerContent={
        hasActive ? (
          <>
            <WheatOff aria-hidden="true" className="size-5 text-amber-400" />
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] leading-none font-bold text-zinc-950 shadow-sm"
            >
              {activeCount}
            </span>
          </>
        ) : (
          <WheatOff aria-hidden="true" className="size-5" />
        )
      }
      panelClassName="absolute inset-x-0 top-full z-50 mt-2 sm:inset-x-auto sm:left-1/2 sm:w-120 sm:-translate-x-1/2"
    />
  );
}
