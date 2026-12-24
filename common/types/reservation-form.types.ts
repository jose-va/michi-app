import { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { toReservationDateKey } from "../utils/reservation-day";
import {
  RESERVATION_HOLIDAY_ERROR_MESSAGE,
  RESERVATION_NO_DINNER_ERROR_MESSAGE,
  RESERVATION_NO_LUNCH_ERROR_MESSAGE,
  isDinnerStartTime,
  isHolidayBlockedDate,
  isNoDinnerDateKey,
  isNoLunchDateKey,
} from "../utils/reservation-holidays";

export const formSchema = z
  .object({
    date: z.date().refine((date) => !isHolidayBlockedDate(date), {
      message: RESERVATION_HOLIDAY_ERROR_MESSAGE,
    }),
    guests: z.string().min(1, "Por favor, seleccione el número de comensales."),
    location: z.enum(["INSIDE", "OUTSIDE"]),
    startTime: z.string().min(1, "Seleccione una de las horas disponibles."),
    name: z.string().min(2, "Por favor, introduzca su nombre"),
    phone: z.string().min(9, "El número de teléfono introducido no es correcto"),
    email: z
      .email("El correo electrónico introducido no es correcto")
      .nullable()
      .or(z.literal("")),
    observations: z.string().nullable().or(z.literal("")),
    user: z.string().nullable().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    const dateKey = toReservationDateKey(values.date);
    if (isNoDinnerDateKey(dateKey) && isDinnerStartTime(values.startTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: RESERVATION_NO_DINNER_ERROR_MESSAGE,
      });
    }
    if (isNoLunchDateKey(dateKey) && !isDinnerStartTime(values.startTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: RESERVATION_NO_LUNCH_ERROR_MESSAGE,
      });
    }
  });

export type ReservationFormValues = z.infer<typeof formSchema>;

export type ReservationFormProps= {
  form: UseFormReturn<ReservationFormValues>;
}

