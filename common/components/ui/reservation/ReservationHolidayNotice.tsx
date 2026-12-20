import { CalendarOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getHolidayNoticeState,
  type ReservationHolidaysConfig,
} from "@/common/utils/reservation-holidays";

export default function ReservationHolidayNotice({
  className,
  now,
  holidays,
}: {
  className?: string;
  now?: Date;
  holidays?: ReservationHolidaysConfig;
}) {
  const notice = getHolidayNoticeState(now, holidays);
  if (!notice.showNotice || !notice.title || !notice.body) {
    return null;
  }

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border bg-black/65 px-4 py-3 text-sm text-zinc-200 shadow-lg backdrop-blur-md",
        notice.isTodayHoliday
          ? "border-red-400/35"
          : "border-amber-400/30",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
          notice.isTodayHoliday
            ? "bg-red-500/15 text-red-300"
            : "bg-amber-400/15 text-amber-300",
        )}
      >
        <CalendarOff className="size-4" />
      </span>
      <p className="leading-relaxed font-normal">
        <strong
          className={cn(
            "font-semibold",
            notice.isTodayHoliday ? "text-red-200" : "text-amber-200",
          )}
        >
          {notice.title}
        </strong>{" "}
        {notice.body}
      </p>
    </div>
  );
}
