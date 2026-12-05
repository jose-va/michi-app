"use client";

import type { ComponentProps } from "react";
import Image from "next/image";
import { allergens, getAllergenTitle, getAllergenIcon } from "@/common/mappers/allergen.mapper";
import { ToggleGroup, ToggleGroupItem } from "@/shadcn/components/toggle-group";

type AllergenGridProps = Omit<
  ComponentProps<"div">,
  "value" | "onChange" | "defaultValue" | "dir"
> & {
  value: string[];
  onChange: (value: string[]) => void;
  ariaLabel?: string;
};

/** Rejilla de alérgenos con iconos (selección múltiple). Las props extra (id, aria-*) van al grupo. */
export default function AllergenGrid({
  value,
  onChange,
  ariaLabel = "Alérgenos",
  className = "",
  ...rest
}: AllergenGridProps) {
  return (
    <ToggleGroup
      {...rest}
      type="multiple"
      value={value}
      onValueChange={onChange}
      aria-label={ariaLabel}
      className={`w-full ${className}`}
      spacing={4}
    >
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {allergens.map((allergen) => (
          <ToggleGroupItem
            key={allergen}
            value={allergen}
            className="flex h-auto min-h-12 w-full min-w-0 flex-row items-center justify-start gap-2 rounded-md border border-white/4 px-3 py-2 text-left whitespace-normal data-[state=on]:border-white/30"
          >
            <Image
              src={getAllergenIcon(allergen)}
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span className="text-xs font-medium leading-tight">
              {getAllergenTitle(allergen)}
            </span>
          </ToggleGroupItem>
        ))}
      </div>
    </ToggleGroup>
  );
}
