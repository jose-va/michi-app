import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shadcn/components/empty";
import { CalendarOff } from "lucide-react";


export function ReservationEmpty() {
  return (
    <Empty className="animate-fade-in-up my-5 mx-auto h-50 w-full rounded-2xl border border-white/10 bg-zinc-950/60 shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md motion-reduce:animate-none md:w-100">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="bg-transparent"
        >
          <CalendarOff className="size-8" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No hay reservas</EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          Todavía no se ha hecho ninguna reserva...
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}