"use client";

import { useEffect, useState } from "react";

import type { Hours } from "@/common/types/hour.types";
import {
  getLoadedHours,
  type LoadedHoursState,
} from "@/common/utils/reservation-hours";

// Horas de `hoursPromise` cuando se resuelven; `null` mientras se cargan
// (también justo después de cambiar de promesa por otro día o comensales).
export function useLoadedHours(hoursPromise: Promise<Hours>): Hours | null {
  const [state, setState] = useState<LoadedHoursState>(null);

  useEffect(() => {
    let active = true;
    hoursPromise.then((hours) => {
      if (active) setState({ promise: hoursPromise, hours });
    });
    return () => {
      active = false;
    };
  }, [hoursPromise]);

  return getLoadedHours(state, hoursPromise);
}
