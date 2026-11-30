"use client";

import AllergenGrid from "@/common/components/layout/product/AllergenGrid";
import { FormControl } from "@/shadcn/components/form";

export default function AllergenInput({
  field,
}: {
  field: { value?: string[]; onChange: (value: string[]) => void };
}) {
  return (
    <div className="w-full rounded-lg border border-white/15 bg-[#161b1d] p-3">
      <FormControl>
        <AllergenGrid value={field.value ?? []} onChange={field.onChange} />
      </FormControl>
    </div>
  );
}
