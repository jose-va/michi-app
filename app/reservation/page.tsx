import { ReservationPage } from "@/common/components/pages/reservation/ReservationPage";
import { ReservationService } from "@/service/ReservationService";
import {
  EMPTY_HOURS,
  shouldRequestHours,
} from "@/common/utils/reservation-hours";
import { filterHoursForDate } from "@/common/utils/reservation-holidays";
import JsonLd from "@/common/components/JsonLd";
import { reservationJsonLd } from "@/lib/schema";
import {
  RESERVATION_DESCRIPTION,
  RESERVATION_TITLE,
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";

// openGraph y twitter reemplazan los del layout: se repiten sus datos comunes.
export const metadata: Metadata = {
  title: RESERVATION_TITLE,
  description: RESERVATION_DESCRIPTION,
  alternates: { canonical: "/reservation" },
  openGraph: {
    ...sharedOpenGraph,
    title: withSiteName(RESERVATION_TITLE),
    description: RESERVATION_DESCRIPTION,
    url: "/reservation",
  },
  twitter: {
    ...sharedTwitter,
    title: withSiteName(RESERVATION_TITLE),
    description: RESERVATION_DESCRIPTION,
  },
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
      ? ReservationService.getAvailableHours(date, guests).then((hours) =>
          filterHoursForDate(date, hours),
        )
      : Promise.resolve(EMPTY_HOURS);

  return (
    <div  className="flex flex-col gap-4">
      <JsonLd data={reservationJsonLd} />
      <ReservationPage hoursPromise={hoursPromise} />
    </div>
  )
}
