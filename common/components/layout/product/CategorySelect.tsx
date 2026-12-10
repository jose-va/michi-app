"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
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
  decideCategoryPress,
  getSelectedCategoryOption,
  parseProductQuery,
} from "@/common/utils/product-query";

/** Radix vacía su búsqueda por tecleo 1 s después de la última tecla. */
const TYPEAHEAD_RESET_MS = 1000;

export const CategorySelect = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const pointerTypeRef = useRef("touch");
  const lastTypeaheadRef = useRef(0);

  const query = parseProductQuery(searchParams);
  // «Todos» queda marcado sin category; "" = sin selección (category no válida).
  const selected = getSelectedCategoryOption(query);

  // Cambiar la principal quita la subcategoría y vuelve a la página 1, sin
  // añadir historial ni desplazar la vista (RF-16, RF-19, RF-24); repulsar la
  // elegida vuelve a «Todos» y «Todos» ya elegido no navega.
  function handlePress(value: string) {
    const next = decideCategoryPress(query, value);
    if (next === null) return;
    router.replace(buildProductHref(pathname, next), { scroll: false });
  }

  function isTypingAhead() {
    return Date.now() - lastTypeaheadRef.current < TYPEAHEAD_RESET_MS;
  }

  // Misma regla que Radix: un carácter suelto busca por tecleo; el espacio
  // solo cuenta si ya hay una búsqueda en curso.
  function trackTypeahead(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.key.length !== 1) return;
    if (event.key !== " " || isTypingAhead()) lastTypeaheadRef.current = Date.now();
  }

  // Radix no llama a onValueChange si se elige el valor ya seleccionado, pero
  // sí cierra el menú: la opción marcada replica su detección de selección
  // (ratón en pointerup, toque y lápiz en click, Enter/Espacio) para volver a
  // «Todos». Solo la opción marcada los lleva, así que nunca se navega dos veces.
  const repressHandlers = {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      pointerTypeRef.current = event.pointerType;
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      pointerTypeRef.current = event.pointerType;
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      // Radix cancela el pointerup que sigue a la apertura con el puntero.
      if (event.defaultPrevented) return;
      if (pointerTypeRef.current === "mouse") handlePress(selected);
    },
    onClick: () => {
      if (pointerTypeRef.current !== "mouse") handlePress(selected);
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Enter" || (event.key === " " && !isTypingAhead())) {
        handlePress(selected);
      }
    },
  };

  return (
    <Select value={selected} onValueChange={handlePress}>
      <SelectTrigger className="filter-input w-fit shrink-0 gap-1.5 pr-2.5 pl-3 text-zinc-200! data-[size=default]:h-10 md:mt-0.5">
        <span>Categorías</span>
      </SelectTrigger>
      <SelectContent
        position="popper"
        sideOffset={4}
        className="max-h-80"
        onKeyDown={trackTypeahead}
      >
        <SelectGroup >
          <SelectLabel>Elige una categoría</SelectLabel>
          {MAIN_FILTER_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              {...(option.value === selected ? repressHandlers : undefined)}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
