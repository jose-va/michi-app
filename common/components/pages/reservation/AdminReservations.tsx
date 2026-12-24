import ReservationShiftTabs from "../../ui/reservation/ReservationShiftTabs";
import {
  groupReservationsByShift,
  sortReservationsByTimeAndName,
} from "@/common/utils/reservation-day";
import { getReservationsWithAutoCancel } from "@/lib/admin-reservations";
import { CalendarOff } from "lucide-react";

export default async function AdminReservations({ date }: { date: string }) {
  const reservations = await getReservationsWithAutoCancel(date);
  if (reservations === null) {
    return (
      <section className="flex flex-col">
        <p
          role="alert"
          className="animate-fade-in-up my-5 flex w-full items-center gap-2.5 rounded-2xl border border-destructive/50 bg-zinc-950/65 px-5 py-6 text-destructive shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md motion-reduce:animate-none"
        >
          Error al cargar las reservas<CalendarOff size={18} className="mt-0.5"/>
        </p>
      </section>
    );
  }
  const ordered = sortReservationsByTimeAndName(reservations);
  const groups = groupReservationsByShift(ordered);
  return (
    <section className="flex flex-col gap-6">
      <ReservationShiftTabs lunch={groups.lunch} dinner={groups.dinner} />
    </section>
  );
}
