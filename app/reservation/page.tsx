import { ReservationPage } from "@/common/components/pages/reservation/ReservationPage";
import { ReservationService } from "@/service/ReservationService";
import {
  EMPTY_HOURS,
  shouldRequestHours,
} from "@/common/utils/reservation-hours";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reservar",
  description: "Disfruta de una experiencia gastronómica japonesa auténtica y cercana en Granada. Reserva ya tu mesa online en Michi Sushi.",
  alternates: { canonical: "/reservation" },
};

export default async function ReservationDashboard({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; guests?: string; step?: string }>;
}) {
  const { date, guests, step } = await searchParams;

  // Sin await: el formulario se pinta al instante y solo la lista de horas
  // espera (Suspense + `use()` en el cliente, con skeleton).
  const hoursPromise =
    shouldRequestHours({ step, date, guests }) && date && guests
      ? ReservationService.getAvailableHours(date, guests)
      : Promise.resolve(EMPTY_HOURS);

  return (
    <div  className="flex flex-col gap-4">
      <ReservationPage hoursPromise={hoursPromise} />
    </div>
  )
}
