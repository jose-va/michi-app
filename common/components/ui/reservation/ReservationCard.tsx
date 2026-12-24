"use client";

import { useState } from "react";
import Link from "next/link";
import { Reservation } from "@/common/types/reservation.types";
import { getCatAvatarUrl } from "@/common/utils/cat-avatar";
import { isInactiveReservation } from "@/common/utils/reservation-day";
import { Badge } from "@/shadcn/components/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/card";
import { ReservationCancel } from "./ReservationCancel";
import { cn } from "@/lib/utils";
import { Phone, CalendarDays, Clock, Users } from "lucide-react";

export default function ReservationCard({
  reservation,
  index,
}: {
  reservation: Reservation;
  index: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const dateLabel = new Date(`${reservation.date}T12:00:00`).toLocaleDateString(
    "es-ES",
    {
      day: "numeric",
      month: "long",
    }
  );

  return (
    <div
      className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
      style={{
        animationDelay: `${index * 70}ms`,
        animationFillMode: "both",
      }}
    >
      <Card
        className={cn(
          "relative mt-2 h-full rounded-2xl border border-white/10 bg-zinc-950/65 shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-michi-aqua/30 hover:shadow-[0_12px_32px_-8px_rgba(161,223,226,0.18)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          isInactiveReservation(reservation.state) && "opacity-60 grayscale"
        )}
      >
        <CardHeader>
          <p className="flex items-center gap-2 text-sm font-semibold text-white/90">
            <CalendarDays className="size-4 text-white" aria-hidden="true" />
            <span className="font-semibold text-white">{dateLabel}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <Clock className="size-4 text-white" aria-hidden="true" />
            <span className="tabular-nums">
              {reservation.startTime}
            </span>
          </p>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {!imageFailed && (
                <img
                  src={getCatAvatarUrl(`${reservation.name}-${index}`)}
                  alt={reservation.name}
                  className="size-12 rounded-full object-cover ring-1 ring-michi-aqua/30"
                  loading="lazy"
                  onError={() => setImageFailed(true)}
                />
              )}
              <CardTitle>{reservation.name}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 font-normal">
          <div className="mb-4 flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                reservation.location === "OUTSIDE"
                  ? "border-white/15 bg-white/10 text-white"
                  : "border-michi-aqua/30 bg-michi-aqua/15 text-michi-aqua"
              }
            >
              {reservation.location === "OUTSIDE" ? "Terraza" : "Interior"}
            </Badge>
            <span className="flex items-center gap-1 tabular-nums text-white/90">
              <Users className="size-4 text-white" aria-hidden="true" />
              {reservation.guests}
            </span>
          </div>
          <span className="flex text-sm leading-relaxed text-pretty text-white/90">
            {reservation.observations || "Sin observaciones"}
          </span>
        </CardContent>
        <CardFooter>
          {/* TODO: sustituye este href temporal por el enlace definitivo del teléfono */}
          <Link
            href={`tel:${reservation.phone}`}
            className="inline-flex items-center gap-2 rounded-sm text-sm font-medium tabular-nums text-white/90 transition-[filter,color] hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-michi-aqua"
          >
            <Phone
              className="size-4 text-michi-aqua drop-shadow-[0_0_8px_rgba(161,223,226,0.7)]"
              aria-hidden="true"
            />
            <span className="text-michi-aqua [text-shadow:0_0_8px_rgba(161,223,226,0.7),0_0_18px_rgba(5,85,107,0.55)]">
              {reservation.phone}
            </span>
          </Link>
        </CardFooter>
        {reservation.id && !isInactiveReservation(reservation.state) && (
          <ReservationCancel
            id={reservation.id}
            name={reservation.name}
            date={reservation.date}
            startTime={reservation.startTime}
            triggerButtonClassName="absolute top-2 right-4"
          />
        )}
      </Card>
    </div>
  );
}
