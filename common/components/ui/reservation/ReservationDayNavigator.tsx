"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { es } from "react-day-picker/locale";
import { CalendarSearch } from "lucide-react";

import { montserrat } from "@/app/fonts/font";
import { Calendar } from "@/shadcn/components/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shadcn/components/popover";
import {
  dateKeyToDate,
  dateToDateKey,
  getDayTransitionType,
  isSundayKey,
  nextOpenKey,
  prevOpenKey,
  shiftDateKey,
} from "@/common/utils/reservation-day";

export default function ReservationDayNavigator({
  date,
  today,
  label,
}: {
  date: string;
  today: string;
  label: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const previous = prevOpenKey(date);
  const next = nextOpenKey(date);
  const maxDate = shiftDateKey(today, 30);
  const isPreviousBlocked = previous === date;
  const isNextBlocked = next === date || next > maxDate;
  const baseClass =
    "inline-flex min-h-[44px] min-w-[44px] w-auto items-center justify-center gap-1.5 whitespace-nowrap px-3 text-sm sm:text-base";
  const controlClass = `${baseClass} group rounded-xl font-medium text-zinc-200 transition-colors transition-transform duration-200 hover:bg-white/10 hover:text-white active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&>svg]:transition-transform [&>svg]:duration-200 hover:[&>svg]:scale-110 [&>span]:transition-transform [&>span]:duration-200 motion-reduce:[&>span]:transition-none`;
  const blockedClass = `${baseClass} text-zinc-500 opacity-50`;

  function closeAndRefocus() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <header className="animate-location-header relative flex flex-col items-center gap-3 px-4 pt-6 pb-2 text-center motion-reduce:animate-none md:pt-10 md:pb-4">
        <span
          aria-hidden="true"
          className="from-michi-aqua/15 pointer-events-none absolute -top-6 left-1/2 -z-10 h-44 w-72 -translate-x-1/2 rounded-full bg-radial via-transparent to-transparent blur-2xl md:h-52 md:w-96"
        />
        <div className="flex w-full items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-michi-sake/45 min-[400px]:block sm:w-16"
          />
          <p className="font-editorial text-xs font-normal tracking-[0.35em] text-michi-sake uppercase sm:text-sm">
            Panel de administración
          </p>
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-michi-sake/45 min-[400px]:block sm:w-16"
          />
        </div>
        <h1
          className={`${montserrat.className} neon-title-aqua animate-neon-pulse text-4xl font-extrabold tracking-tight text-balance uppercase motion-reduce:animate-none md:text-5xl`}
        >
          Reservas
        </h1>
        <p className="neon-title-aqua animate-neon-pulse wrap-break-word text-base font-medium motion-reduce:animate-none md:text-lg">
          {label}
        </p>
        <span
          aria-hidden="true"
          className="animate-hero-line primary-glow-line mx-auto mt-2 block h-0.5 w-40 rounded-full motion-reduce:animate-none"
        />
      </header>
      <nav
        aria-label="Navegación por día"
        className="animate-preview-nav mb-2 flex flex-row items-center justify-between gap-2 rounded-2xl border border-white/10 bg-zinc-950/65 px-2.5 py-2 shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md motion-reduce:animate-none"
      >
        {isPreviousBlocked ? (
          <span
            aria-disabled="true"
            aria-label="Día anterior"
            className={blockedClass}
          >
            <span aria-hidden="true" className="shrink-0">‹</span> Anterior
          </span>
        ) : (
          <Link
            href={`/reservation/preview?date=${previous}`}
            transitionTypes={["day-back"]}
            aria-label="Día anterior"
            className={controlClass}
          >
            <span aria-hidden="true" className="shrink-0 text-michi-aqua transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none">‹</span> Anterior
          </Link>
        )}
        <div aria-hidden="true" className="my-2 w-px self-stretch bg-white/10" />
        <Popover
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) {
              triggerRef.current?.focus();
            }
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              aria-label="Elegir fecha"
              className={controlClass}
            >
              <CalendarSearch aria-hidden="true" className="size-5 shrink-0 text-white" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto border border-white/10 bg-[#090B0C]! p-2 text-white shadow-xl backdrop-blur-none"
            onEscapeKeyDown={closeAndRefocus}
          >
            <Calendar
              mode="single"
              defaultMonth={dateKeyToDate(date)}
              selected={dateKeyToDate(date)}
              onSelect={(day) => {
                if (!day) {
                  return;
                }
                const chosenKey = dateToDateKey(
                  day.getFullYear(),
                  day.getMonth() + 1,
                  day.getDate()
                );
                if (chosenKey === date) {
                  closeAndRefocus();
                  return;
                }
                if (isSundayKey(chosenKey) || chosenKey > maxDate) {
                  return;
                }
                closeAndRefocus();
                router.push(`/reservation/preview?date=${chosenKey}`, {
                  transitionTypes: [getDayTransitionType(date, chosenKey)],
                });
              }}
              modifiers={{
                past: { before: dateKeyToDate(today) },
              }}
              modifiersClassNames={{
                past: "text-muted-foreground opacity-55 hover:opacity-100 data-[selected=true]:opacity-100",
              }}
              disabled={[
                { after: dateKeyToDate(maxDate) },
                { dayOfWeek: [0] },
              ]}
              locale={es}
              weekStartsOn={1}
            />
          </PopoverContent>
        </Popover>
        <div aria-hidden="true" className="my-2 w-px self-stretch bg-white/10" />
        {isNextBlocked ? (
          <span
            aria-disabled="true"
            aria-label="Día siguiente"
            className={blockedClass}
          >
            Siguiente <span aria-hidden="true" className="shrink-0">›</span>
          </span>
        ) : (
          <Link
            href={`/reservation/preview?date=${next}`}
            transitionTypes={["day-forward"]}
            aria-label="Día siguiente"
            className={controlClass}
          >
            Siguiente <span aria-hidden="true" className="shrink-0 text-michi-aqua transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">›</span>
          </Link>
        )}
      </nav>
    </>
  );
}
