"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/shadcn/components/pagination";

import { cn } from "@/lib/utils";
import { paginationIntent } from "@/common/utils/listing-focus";
import {
  buildProductHref,
  getProductQueryKey,
  parseProductQuery,
  withPage,
} from "@/common/utils/product-query";

interface Props {
  currentPage: number;
  totalPages: number;
}

export function ProductPagination({ currentPage, totalPages }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Paginar añade entrada al historial (push) sin desplazar; el listado nuevo
  // consume la intención y sube la vista y el foco (RF-19, RF-23).
  function goToPage(page: number) {
    const query = parseProductQuery(searchParams);
    const next = withPage(query, page);
    paginationIntent.mark(getProductQueryKey(next));
    router.push(buildProductHref(pathname, next), { scroll: false });
  }

  return (
    <Pagination className="mt-10 mb-5">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => goToPage(currentPage - 1)}
            className={cn(
              "cursor-pointer",
              currentPage == 0
                ? "pointer-events-none opacity-50"
                : "black-glassmorphism"
            )}
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            onClick={() => goToPage(currentPage + 1)}
            className={cn(
              "cursor-pointer",
              currentPage == totalPages - 1
                ? "pointer-events-none opacity-50"
                : "black-glassmorphism"
            )}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
