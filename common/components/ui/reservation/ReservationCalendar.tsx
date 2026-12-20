"use client";

import { es } from "react-day-picker/locale";
import { Calendar } from "@/shadcn/components/calendar";
import { isHolidayBlockedDate } from "@/common/utils/reservation-holidays";

export default function ReservationCalendar({
  selectedValue,
  onChange,
}: {
  selectedValue: Date;
  onChange: (date: Date) => void;
}) {
  const today = new Date();

  return (
    <div className="flex flex-wrap gap-4 mt-2">
      <Calendar
        mode="single"
        selected={selectedValue}
        onSelect={(newDate) => {
          if (newDate) onChange(newDate);
        }}
        // Sin fechas pasadas, sin domingos y sin festivos bloqueados (Navidad y los configurados en la lista)
        disabled={[{ before: today }, { dayOfWeek: [0] }, isHolidayBlockedDate]}
        locale={es}
        weekStartsOn={1}
        className="mt-1 rounded-lg border [&_button[data-selected-single=true]]:bg-green-600 [&_button[data-selected-single=true]]:text-white"
      />
    </div>
  );
}
