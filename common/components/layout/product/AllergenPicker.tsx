"use client";

import type { ReactElement } from "react";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/shadcn/components/collapsible";
import { ChevronDown } from "lucide-react";
import AllergenGrid from "@/common/components/layout/product/AllergenGrid";

type AllergenPickerProps = {
  value: string[];
  onChange: (value: string[]) => void;
  panelClassName?: string;
  triggerClassName?: string;
  triggerLabel?: string;
  /** Permite envolver solo el botón (p. ej. con FormControl). */
  wrapTrigger?: (trigger: ReactElement) => ReactElement;
};

export default function AllergenPicker({
  value,
  onChange,
  panelClassName = "",
  triggerClassName = "filter-input max-w-50 justify-between gap-1",
  triggerLabel = "Alérgenos",
  wrapTrigger,
}: AllergenPickerProps) {
  const trigger = (
    <CollapsibleTrigger className={triggerClassName}>
      <span className="min-w-0 flex-1 truncate text-left">{triggerLabel}</span>
      <ChevronDown className="size-4 shrink-0" />
    </CollapsibleTrigger>
  );

  return (
    <Collapsible className="w-full rounded-md">
      {wrapTrigger ? wrapTrigger(trigger) : trigger}

      <CollapsibleContent
        className={`rounded-lg border border-white/15 bg-[#161b1d] p-3 ${panelClassName}`}
      >
        <AllergenGrid value={value} onChange={onChange} />
      </CollapsibleContent>
    </Collapsible>
  );
}
