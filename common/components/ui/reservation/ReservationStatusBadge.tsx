import { Badge } from "@/shadcn/components/badge";
import { cn } from "@/lib/utils";
import { RESERVATION_STATUS_LABEL } from "@/common/utils/reservation-status";

// Píldora estática (sin role de aviso ni tooltip): el punto es decorativo.
export default function ReservationStatusBadge({
  className,
}: {
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 border-emerald-400/30 bg-emerald-500/10 text-xs font-medium text-emerald-300",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none"
      />
      {RESERVATION_STATUS_LABEL}
    </Badge>
  );
}
