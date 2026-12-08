"use client";

import { useSearchParams, usePathname, useRouter } from "next/navigation";
import {
  buildProductHref,
  parseProductQuery,
  withAllergens,
} from "@/common/utils/product-query";
import AllergenPicker from "@/common/components/layout/product/AllergenPicker";
import { getAllergenCountLabel } from "@/common/mappers/allergen.mapper";

export default function AllergenSelect() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const query = parseProductQuery(searchParams);
  const selected = query.allergens;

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
      triggerLabel={getAllergenCountLabel(selected.length)}
      panelClassName="absolute inset-x-3 top-full z-50 mt-2 sm:inset-x-auto sm:left-1/2 sm:w-120 sm:-translate-x-1/2"
    />
  );
}
