"use client";

import type { ReactElement, ReactNode } from "react";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/shadcn/components/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/components/tooltip";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import AllergenGrid from "@/common/components/layout/product/AllergenGrid";

type AllergenPickerProps = {
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
  panelClassName?: string;
  triggerClassName?: string;
  triggerLabel?: string;
  triggerAriaLabel?: string;
  triggerTooltip?: string;
  triggerContent?: ReactNode;
  /** Permite envolver solo el botón (p. ej. con FormControl). */
  wrapTrigger?: (trigger: ReactElement) => ReactElement;
};

export default function AllergenPicker({
  value,
  onChange,
  className = "w-full",
  panelClassName = "",
  triggerClassName = "filter-input max-w-50 justify-between gap-1",
  triggerLabel = "Alérgenos",
  triggerAriaLabel,
  triggerTooltip,
  triggerContent,
  wrapTrigger,
}: AllergenPickerProps) {
  const trigger = (
    <CollapsibleTrigger className={triggerClassName} aria-label={triggerAriaLabel}>
      {triggerContent ?? (
        <>
          <span className="min-w-0 flex-1 truncate text-left">{triggerLabel}</span>
          <ChevronDown className="size-4 shrink-0" />
        </>
      )}
    </CollapsibleTrigger>
  );

  const wrappedTrigger = wrapTrigger ? wrapTrigger(trigger) : trigger;

  return (
    <Collapsible className={cn("rounded-md", className)}>
      {triggerTooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>{wrappedTrigger}</TooltipTrigger>
          <TooltipContent>{triggerTooltip}</TooltipContent>
        </Tooltip>
      ) : (
        wrappedTrigger
      )}

      <CollapsibleContent
        className={`rounded-lg border border-white/15 bg-[#161b1d] p-3 ${panelClassName}`}
      >
        <AllergenGrid value={value} onChange={onChange} />
      </CollapsibleContent>
    </Collapsible>
  );
}
