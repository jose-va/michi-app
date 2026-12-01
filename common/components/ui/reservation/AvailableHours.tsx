"use client";

import { use } from "react";
import { TimerOff } from "lucide-react";

import type { Hours } from "@/common/types/hour.types";
import HourPreview from "./HourPreview";

// Lista de horas de una pestaña: suspende con `use()` hasta que llega la
// respuesta del backend (el `<Suspense>` padre muestra `HourSkeleton`).
export default function AvailableHours({
  hoursPromise,
  location,
  selectedHour,
  selectHour,
}: {
  hoursPromise: Promise<Hours>;
  location: "INSIDE" | "OUTSIDE";
  selectedHour: string;
  selectHour: (hour: string) => void;
}) {
  const hours = use(hoursPromise);
  const list = location === "INSIDE" ? hours.insideHours : hours.outsideHours;

  if (list.length === 0) {
    return (
      <span className="text-red-400 flex gap-2 mt-2">
        No hay horas disponibles
        <TimerOff className="size-4" />
      </span>
    );
  }

  return (
    <HourPreview
      hours={list}
      selectedHour={selectedHour}
      selectHour={selectHour}
    />
  );
}
