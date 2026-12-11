import type { FocusEvent, KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import type { SubcategoryChip } from "@/common/mappers/subcategory.mapper";

type SubcategoryChipsViewProps = {
  chips: readonly SubcategoryChip[];
  /** Código del chip que se ve elegido o `null` (ninguno). */
  selected: string | null;
  /** Índice del único chip con `tabIndex=0` (una parada de Tab). */
  tabStop: number;
  onPress: (value: string) => void;
  onChipKeyDown: (index: number, event: KeyboardEvent<HTMLButtonElement>) => void;
  onChipFocus: (index: number, event: FocusEvent<HTMLButtonElement>) => void;
  onGroupBlur: (event: FocusEvent<HTMLDivElement>) => void;
  setChipRef: (index: number, element: HTMLButtonElement | null) => void;
};

/**
 * Presentación de la tira de chips (spec 014, RF-37, RF-41, RNF-9): grupo
 * «Subcategorías» de botones conmutables (`aria-pressed`), como mucho uno
 * pulsado, con una sola parada de Tab. Sin hooks: se prueba con
 * `renderToStaticMarkup`.
 */
export default function SubcategoryChipsView({
  chips,
  selected,
  tabStop,
  onPress,
  onChipKeyDown,
  onChipFocus,
  onGroupBlur,
  setChipRef,
}: SubcategoryChipsViewProps) {
  return (
    <>
      <div aria-hidden="true" className="h-5 w-px shrink-0 bg-white/15 md:mt-3" />
      <div
        role="group"
        aria-label="Subcategorías"
        onBlur={onGroupBlur}
        className="flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto p-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_88%,transparent)] md:flex-wrap md:overflow-visible md:pr-1 md:[mask-image:none]"
      >
        {chips.map((chip, index) => (
          <button
            key={chip.value}
            ref={(element) => setChipRef(index, element)}
            type="button"
            aria-pressed={chip.value === selected}
            tabIndex={index === tabStop ? 0 : -1}
            onClick={() => onPress(chip.value)}
            onKeyDown={(event) => onChipKeyDown(index, event)}
            onFocus={(event) => onChipFocus(index, event)}
            className={cn(
              "inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-950/90 px-4 text-sm font-medium whitespace-nowrap text-zinc-200 shadow-lg backdrop-blur-md transition-colors motion-reduce:transition-none hover:bg-zinc-900 hover:text-white md:min-h-9",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              "aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary aria-pressed:hover:text-primary-foreground aria-pressed:hover:brightness-110",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </>
  );
}
