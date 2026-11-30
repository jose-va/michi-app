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
          className="black-glassmorphism my-5 w-full border border-destructive/60 px-4 py-6 text-destructive flex gap-2"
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
