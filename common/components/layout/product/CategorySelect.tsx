"use client";

import { MAIN_FILTER_OPTIONS } from "@/common/mappers/main-category.mapper";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/shadcn/components/select";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import {
  buildProductHref,
  parseProductQuery,
  withCategory,
} from "@/common/utils/product-query";

export const CategorySelect = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const query = parseProductQuery(searchParams);
  const currentCategory =
    query.category.kind === "featured"
      ? "featured"
      : query.category.kind === "vegan"
        ? "vegan"
        : query.category.kind === "main"
          ? query.category.main
          : undefined;

  // Cambiar la principal quita la subcategoría y vuelve a la página 1, sin
  // añadir historial ni desplazar la vista (RF-16, RF-19, RF-24).
  function handleCategory(value: string) {
    const next = withCategory(query, value);
    router.replace(buildProductHref(pathname, next), { scroll: false });
  }
  return (
    <Select value={currentCategory} onValueChange={handleCategory}>
      <SelectTrigger className="filter-input w-fit shrink-0 gap-1.5 pr-2.5 pl-3 text-zinc-200! data-[size=default]:h-10 md:mt-0.5">
        <span>Categorías</span>
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={4} className="max-h-80">
        <SelectGroup >
          <SelectLabel>Elige una categoría</SelectLabel>
          {MAIN_FILTER_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
