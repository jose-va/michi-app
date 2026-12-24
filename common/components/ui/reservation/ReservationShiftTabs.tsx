"use client";

import type { Reservation } from "@/common/types/reservation.types";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shadcn/components/tabs";
import { isInactiveReservation } from "@/common/utils/reservation-day";
import ReservationCard from "./ReservationCard";
import { ReservationEmpty } from "./ReservationEmpty";

export default function ReservationShiftTabs({
  lunch,
  dinner,
}: {
  lunch: Reservation[];
  dinner: Reservation[];
}) {
  const activeLunchCount = lunch.filter((r) => !isInactiveReservation(r.state)).length;
  const activeDinnerCount = dinner.filter(
    (r) => !isInactiveReservation(r.state)
  ).length;
  return (
    <Tabs defaultValue="comida" className="flex flex-col">
      <TabsList
        variant="line"
        className="rounded-2xl border border-white/10 bg-zinc-950/55 p-1 backdrop-blur-md"
      >
        <TabsTrigger
          value="comida"
          className="py-2.5 text-sm font-semibold tracking-wide text-zinc-400 transition-colors hover:text-white data-active:text-white"
        >
          Comida <span className="tabular-nums text-michi-aqua">({activeLunchCount})</span>
        </TabsTrigger>
        <TabsTrigger
          value="cena"
          className="py-2.5 text-sm font-semibold tracking-wide text-zinc-400 transition-colors hover:text-white data-active:text-white"
        >
          Cena <span className="tabular-nums text-michi-aqua">({activeDinnerCount})</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="comida" className="mt-4">
        {lunch.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lunch.map((reservation, index) => (
              <ReservationCard
                key={`${reservation.date}-${reservation.startTime}-${reservation.name}-${index.toString()}`}
                index={index}
                reservation={reservation}
              />
            ))}
          </div>
        ) : (
          <ReservationEmpty />
        )}
      </TabsContent>
      <TabsContent value="cena" className="mt-4">
        {dinner.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dinner.map((reservation, index) => (
              <ReservationCard
                key={`${reservation.date}-${reservation.startTime}-${reservation.name}-${index.toString()}`}
                index={index}
                reservation={reservation}
              />
            ))}
          </div>
        ) : (
          <ReservationEmpty />
        )}
      </TabsContent>
    </Tabs>
  );
}
