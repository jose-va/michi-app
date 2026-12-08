"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/shadcn/components/input";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { shouldSyncSearchInput } from "@/common/utils/listing-focus";
import {
  buildProductHref,
  parseProductQuery,
  withName,
} from "@/common/utils/product-query";

export default function ProductSearch() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const query = parseProductQuery(searchParams);
  const inputRef = useRef<HTMLInputElement>(null);
  // Direcciones que ha escrito el propio buscador y aún no ha alcanzado la URL.
  const pendingTyped = useRef<string[]>([]);

  // Cada pulsación conserva la subcategoría y vuelve a la página 1, sin añadir
  // historial ni desplazar la vista (RF-16, RF-19, RF-24).
  function handleSearch(value: string) {
    const next = withName(query, value);
    pendingTyped.current.push(next.name);
    router.replace(buildProductHref(pathname, next), { scroll: false });
  }

  // El campo no es controlado: muestra `name` al cargar (defaultValue) y se
  // sincroniza con Atrás/Adelante o un enlace sin reescribir lo tecleado (RF-27).
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    if (pendingTyped.current.at(-1) === query.name) pendingTyped.current = [];
    if (shouldSyncSearchInput(query.name, input.value, pendingTyped.current)) {
      input.value = query.name;
      pendingTyped.current = [];
    }
  }, [query.name]);

  return (
    <div className="filter-input min-w-0 flex-1 gap-2 px-3 focus-within:ring-1 focus-within:ring-white/20 focus-within:text-white md:max-w-sm">
      <Search aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
      <Input
        ref={inputRef}
        type="search"
        aria-label="Buscar platos"
        placeholder="Buscar platos..."
        className="h-full border-0 bg-transparent! px-0 text-sm focus-visible:ring-0 hover:cursor-text dark:bg-transparent! dark:hover:bg-transparent"
        defaultValue={query.name}
        onChange={(e) => handleSearch(e.target.value)}
      />
    </div>
  );
}
