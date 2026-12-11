import { useId, type FocusEvent, type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shadcn/components/collapsible";
import type { CategoryMenuItem } from "@/common/utils/product-query";

type CategoryMenuViewProps = {
  items: readonly CategoryMenuItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemClick: (item: CategoryMenuItem, event: MouseEvent<HTMLAnchorElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onBlur: (event: FocusEvent<HTMLDivElement>) => void;
  triggerRef: Ref<HTMLButtonElement>;
  containerRef: Ref<HTMLDivElement>;
};

/**
 * Presentación del menú de categorías (spec 014, RF-5, RF-36, RNF-8):
 * divulgación de navegación sin portal. El contenido está siempre en el HTML
 * (también en el servidor) y lleva `hidden` mientras está cerrado; el
 * elemento con `hidden` no tiene clases de `display` propias. Sin hooks de
 * Next: se prueba con `renderToStaticMarkup`.
 */
export default function CategoryMenuView({
  items,
  open,
  onOpenChange,
  onItemClick,
  onKeyDown,
  onBlur,
  triggerRef,
  containerRef,
}: CategoryMenuViewProps) {
  const labelId = useId();

  return (
    <Collapsible
      ref={containerRef}
      open={open}
      onOpenChange={onOpenChange}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      className="relative shrink-0 md:mt-0.5"
    >
      <CollapsibleTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className="filter-input w-fit shrink-0 cursor-pointer justify-between gap-1.5 pr-2.5 pl-3 whitespace-nowrap text-zinc-200! outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span>Categorías</span>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent forceMount hidden={!open} className="absolute top-full left-0 z-50 mt-1">
        <div className="max-h-80 w-max max-w-[calc(100vw-2rem)] min-w-44 overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 motion-reduce:animate-none">
          <p id={labelId} className="px-1.5 py-1 text-xs text-muted-foreground">
            Elige una categoría
          </p>
          <ul aria-labelledby={labelId}>
            {items.map((item) => (
              <li key={item.value}>
                <a
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  onClick={(event) => onItemClick(item, event)}
                  className={cn(
                    "flex min-h-8 w-full items-center justify-between gap-3 rounded-md py-1.5 pr-2 pl-1.5 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    item.current && "font-semibold",
                  )}
                >
                  {item.label}
                  {item.current ? (
                    <CheckIcon aria-hidden="true" className="pointer-events-none size-4 shrink-0" />
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
