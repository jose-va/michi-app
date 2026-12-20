import { addDays } from "date-fns";
import { isValidDateKey } from "./reservation-day";

export interface BlockedReservationHoliday {
  month: number;
  day: number;
  label: string;
}

/** Festivos recurrentes anuales sin reservas (mes 1–12, día 1–31). */
export const BLOCKED_RESERVATION_HOLIDAYS: readonly BlockedReservationHoliday[] = [
  { month: 12, day: 25, label: "Navidad" },
  { month: 1, day: 1, label: "Año Nuevo" },
] as const;

export const RESERVATION_HOLIDAY_NOTICE_TITLE = "Cierre por festivo:";

export const RESERVATION_HOLIDAY_NOTICE_BODY =
  "Los días 25 de diciembre (Navidad) y 1 de enero (Año Nuevo) permaneceremos cerrados y no se admiten reservas.";

export const RESERVATION_HOLIDAY_NOTICE = `${RESERVATION_HOLIDAY_NOTICE_TITLE} ${RESERVATION_HOLIDAY_NOTICE_BODY}`;

export const RESERVATION_HOLIDAY_ERROR_MESSAGE =
  "Ese día permanecemos cerrados por festivo. Por favor, seleccione otra fecha.";

const RESTAURANT_TIME_ZONE = "Europe/Madrid";

function findHolidayByMonthDay(
  month: number,
  day: number,
): BlockedReservationHoliday | undefined {
  return BLOCKED_RESERVATION_HOLIDAYS.find(
    (holiday) => holiday.month === month && holiday.day === day,
  );
}

/** Motivo del cierre festivo para una fecha local del cliente, o `null` si abre. */
export function getHolidayBlockedReason(date: Date): string | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }
  const holiday = findHolidayByMonthDay(date.getMonth() + 1, date.getDate());
  return holiday?.label ?? null;
}

export function isHolidayBlockedDate(date: Date): boolean {
  return getHolidayBlockedReason(date) !== null;
}

/** Comprueba una clave `yyyy-MM-dd` (segura en servidor sin desvío UTC). */
export function isHolidayBlockedDateKey(dateKey: string): boolean {
  if (!isValidDateKey(dateKey)) {
    return false;
  }
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  return findHolidayByMonthDay(month, day) !== undefined;
}

/** Día cerrado en reservas: domingo o festivo bloqueado. */
export function isClosedReservationDate(date: Date): boolean {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return false;
  }
  return date.getDay() === 0 || isHolidayBlockedDate(date);
}

/**
 * Devuelve `from` si está abierto o el siguiente día abierto más cercano,
 * encadenando festivos y domingos consecutivos.
 */
export function getNextAvailableReservationDate(from: Date = new Date()): Date {
  let candidate = new Date(from.getTime());
  if (Number.isNaN(candidate.getTime())) {
    candidate = new Date();
  }
  // Límite de seguridad (máximo 7 saltos para evitar bucles imposibles).
  for (let i = 0; i < 7 && isClosedReservationDate(candidate); i += 1) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

/**
 * Visibilidad del aviso superior de Navidad/Año Nuevo:
 * del 1 de diciembre al 2 de enero (inclusive) en hora de Europe/Madrid.
 */
export function isHolidayNoticeVisible(now: Date = new Date()): boolean {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return false;
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: RESTAURANT_TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 0);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 0);
  return month === 12 || (month === 1 && day <= 2);
}
