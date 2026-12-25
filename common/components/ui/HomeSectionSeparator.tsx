import { cn } from "@/lib/utils";

export type HomeSectionSeparatorVariant = "sake" | "primary";

export interface HomeSectionSeparatorProps {
  variant?: HomeSectionSeparatorVariant;
  className?: string;
}

const VARIANT_STYLES: Record<
  HomeSectionSeparatorVariant,
  {
    line: string;
    glow: string;
    diamond: string;
  }
> = {
  sake: {
    line: "to-michi-sake/55",
    glow: "from-michi-sake/20",
    diamond:
      "border-michi-sand/80 bg-michi-sake/40 shadow-[0_0_12px_rgba(240,152,72,0.45)]",
  },
  primary: {
    line: "via-michi-teal/70 to-michi-aqua/65",
    glow: "from-michi-aqua/20",
    diamond:
      "border-michi-aqua/80 bg-michi-teal/50 shadow-[0_0_12px_rgba(161,223,226,0.4)]",
  },
};

export function HomeSectionSeparator({
  variant = "sake",
  className,
}: HomeSectionSeparatorProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "mx-auto flex w-full max-w-4xl items-center justify-center gap-4 px-2 sm:gap-6",
        className,
      )}
    >
      <span
        className={cn(
          "h-px flex-1 bg-linear-to-r from-transparent",
          styles.line,
        )}
      />
      <span className="relative isolate flex shrink-0 items-center justify-center">
        <span
          className={cn(
            "pointer-events-none absolute -inset-3 z-0 rounded-full bg-radial via-transparent to-transparent",
            styles.glow,
          )}
        />
        <span
          className={cn(
            "relative z-10 block size-2 rotate-45 border",
            styles.diamond,
          )}
        />
      </span>
      <span
        className={cn(
          "h-px flex-1 bg-linear-to-l from-transparent",
          styles.line,
        )}
      />
    </div>
  );
}
