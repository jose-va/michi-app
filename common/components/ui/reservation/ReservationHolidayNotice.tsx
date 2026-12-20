import { CalendarOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  RESERVATION_HOLIDAY_NOTICE_BODY,
  RESERVATION_HOLIDAY_NOTICE_TITLE,
  isHolidayNoticeVisible,
} from "@/common/utils/reservation-holidays";

export default function ReservationHolidayNotice({
  className,
  now,
}: {
  className?: string;
  now?: Date;
}) {
  if (!isHolidayNoticeVisible(now)) {
    return null;
  }

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border border-amber-400/30 bg-black/65 px-4 py-3 text-sm text-zinc-200 shadow-lg backdrop-blur-md",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300"
      >
        <CalendarOff className="size-4" />
      </span>
      <p className="leading-relaxed font-normal">
        <strong className="font-semibold text-amber-200">
          {RESERVATION_HOLIDAY_NOTICE_TITLE}
        </strong>{" "}
        {RESERVATION_HOLIDAY_NOTICE_BODY}
      </p>
    </div>
  );
}
