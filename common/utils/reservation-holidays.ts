import { addDays } from "date-fns";
import {
  dateKeyToDate,
  dateToDateKey,
  isValidDateKey,
  shiftDateKey,
} from "./reservation-day";

export interface RecurringReservationHoliday {
  month: number;
  day: number;
  label: string;
}

export interface SpecificReservationHoliday {
  /** Fecha exacta en formato yyyy-MM-dd (p. ej. "2027-05-27"). */
  date: string;
  label: string;
}

export interface ReservationHolidaysConfig {
  recurring: readonly RecurringReservationHoliday[];
  specific: readonly SpecificReservationHoliday[];
}

export interface ResolvedHolidayOccurrence {
  dateKey: string;
  label: string;
}

export interface HolidayNoticeState {
  showNotice: boolean;
  showStatusBadge: boolean;
  isTodayHoliday: boolean;
  todayHoliday: ResolvedHolidayOccurrence | null;
  upcomingHolidays: readonly ResolvedHolidayOccurrence[];
  title: string | null;
  body: string | null;
}

/** Festivos fijos que se repiten todos los años (mes 1–12, día 1–31). */
export const RECURRING_RESERVATION_HOLIDAYS: readonly RecurringReservationHoliday[] = [
  { month: 12, day: 25, label: "Navidad" },
] as const;

/**
 * Cierres puntuales o festivos móviles (Semana Santa, Corpus, vacaciones, etc.).
 * Ejemplo: `{ date: "2027-05-27", label: "Corpus" }`.
 */
export const SPECIFIC_RESERVATION_HOLIDAYS: readonly SpecificReservationHoliday[] = [];

export const DEFAULT_RESERVATION_HOLIDAYS: ReservationHolidaysConfig = {
  recurring: RECURRING_RESERVATION_HOLIDAYS,
  specific: SPECIFIC_RESERVATION_HOLIDAYS,
};

/** Días previos al festivo en los que se muestra el aviso superior. */
export const HOLIDAY_NOTICE_LOOKAHEAD_DAYS = 7;

export const RESERVATION_HOLIDAY_ERROR_MESSAGE =
  "Ese día permanecemos cerrados por festivo. Por favor, seleccione otra fecha.";

const RESTAURANT_TIME_ZONE = "Europe/Madrid";

function getTodayKeyInMadrid(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: RESTAURANT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? 0);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 0);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 0);
  return dateToDateKey(year, month, day);
}

function formatHolidayDate(dateKey: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: RESTAURANT_TIME_ZONE,
    day: "numeric",
    month: "long",
  }).format(dateKeyToDate(dateKey));
}

function formatHolidayOccurrence(item: ResolvedHolidayOccurrence): string {
  const dateText = formatHolidayDate(item.dateKey);
  const trimmedLabel = item.label.trim();
  return trimmedLabel ? `${dateText} (${trimmedLabel})` : dateText;
}

function joinSpanishList(items: readonly string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} y ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

/** Motivo del cierre festivo para una clave `yyyy-MM-dd`, o `null` si abre. */
export function getHolidayBlockedReasonByKey(
  dateKey: string,
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): string | null {
  if (!isValidDateKey(dateKey)) {
    return null;
  }
  const specific = holidays.specific.find((item) => item.date === dateKey);
  if (specific) {
    return specific.label;
  }
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  const recurring = holidays.recurring.find(
    (item) => item.month === month && item.day === day,
  );
  return recurring?.label ?? null;
}

/** Motivo del cierre festivo para una fecha local del cliente, o `null` si abre. */
export function getHolidayBlockedReason(
  date: Date,
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): string | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }
  const key = dateToDateKey(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  return getHolidayBlockedReasonByKey(key, holidays);
}

export function isHolidayBlockedDate(
  date: Date,
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): boolean {
  return getHolidayBlockedReason(date, holidays) !== null;
}

/** Comprueba una clave `yyyy-MM-dd` (segura en servidor sin desvío UTC). */
export function isHolidayBlockedDateKey(
  dateKey: string,
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): boolean {
  return getHolidayBlockedReasonByKey(dateKey, holidays) !== null;
}

/** Día cerrado en reservas: domingo o festivo bloqueado. */
export function isClosedReservationDate(
  date: Date,
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): boolean {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return false;
  }
  return date.getDay() === 0 || isHolidayBlockedDate(date, holidays);
}

/**
 * Devuelve `from` si está abierto o el siguiente día abierto más cercano,
 * encadenando festivos y domingos consecutivos.
 */
export function getNextAvailableReservationDate(
  from: Date = new Date(),
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): Date {
  let candidate = new Date(from.getTime());
  if (Number.isNaN(candidate.getTime())) {
    candidate = new Date();
  }
  // Límite de seguridad amplio (hasta 30 días cerrados seguidos, p. ej. vacaciones).
  for (let i = 0; i < 30 && isClosedReservationDate(candidate, holidays); i += 1) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

/**
 * Calcula el estado de la alerta superior y del badge «Reservas online operativas»
 * en hora de `Europe/Madrid`:
 * - Hasta 7 días antes de un festivo: alerta visible + badge visible.
 * - El día del festivo: alerta de cierre hoy + badge oculto.
 * - Resto de días: sin alerta + badge visible.
 */
export function getHolidayNoticeState(
  now: Date = new Date(),
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): HolidayNoticeState {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return {
      showNotice: false,
      showStatusBadge: true,
      isTodayHoliday: false,
      todayHoliday: null,
      upcomingHolidays: [],
      title: null,
      body: null,
    };
  }

  const todayKey = getTodayKeyInMadrid(now);
  let todayHoliday: ResolvedHolidayOccurrence | null = null;
  const upcomingHolidays: ResolvedHolidayOccurrence[] = [];

  for (let offset = 0; offset <= HOLIDAY_NOTICE_LOOKAHEAD_DAYS; offset += 1) {
    const key = offset === 0 ? todayKey : shiftDateKey(todayKey, offset);
    const label = getHolidayBlockedReasonByKey(key, holidays);
    if (label !== null) {
      if (offset === 0) {
        todayHoliday = { dateKey: key, label };
      } else {
        upcomingHolidays.push({ dateKey: key, label });
      }
    }
  }

  if (todayHoliday !== null) {
    const todayText = formatHolidayOccurrence(todayHoliday);
    const upcomingSuffix =
      upcomingHolidays.length > 0
        ? ` ${upcomingHolidays.length === 1 ? "Próximo cierre" : "Próximos cierres"}: ${joinSpanishList(upcomingHolidays.map(formatHolidayOccurrence))}.`
        : " Puede reservar para otro día disponible.";
    return {
      showNotice: true,
      showStatusBadge: false,
      isTodayHoliday: true,
      todayHoliday,
      upcomingHolidays,
      title: "Hoy cerrado por festivo:",
      body: `Hoy, ${todayText}, permaneceremos cerrados y no se admiten reservas.${upcomingSuffix}`,
    };
  }

  if (upcomingHolidays.length > 0) {
    const formattedList = joinSpanishList(
      upcomingHolidays.map(formatHolidayOccurrence),
    );
    const prefix = upcomingHolidays.length === 1 ? "El día" : "Los días";
    return {
      showNotice: true,
      showStatusBadge: true,
      isTodayHoliday: false,
      todayHoliday: null,
      upcomingHolidays,
      title: "Cierre por festivo:",
      body: `${prefix} ${formattedList} permaneceremos cerrados y no se admiten reservas.`,
    };
  }

  return {
    showNotice: false,
    showStatusBadge: true,
    isTodayHoliday: false,
    todayHoliday: null,
    upcomingHolidays: [],
    title: null,
    body: null,
  };
}

export function isHolidayNoticeVisible(
  now: Date = new Date(),
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): boolean {
  return getHolidayNoticeState(now, holidays).showNotice;
}

export function isTodayBlockedHoliday(
  now: Date = new Date(),
  holidays: ReservationHolidaysConfig = DEFAULT_RESERVATION_HOLIDAYS,
): boolean {
  return getHolidayNoticeState(now, holidays).isTodayHoliday;
}
