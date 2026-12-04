import { Button } from "@/shadcn/components/button";
import GoogleMaps from "../../ui/location/GoogleMaps";
import { MICHI_ADDRESS, MICHI_DIRECTIONS_URL } from "@/common/utils/location";
import Link from "next/link";
import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { montserrat } from "@/app/fonts/font";
import { getScheduleByService } from "@/common/utils/home-content";
import { FOOTER_CONTACT } from "@/common/components/layout/footer-links";

const SCHEDULE = getScheduleByService();
// Mismos datos que el pie; si falta una entrada, se omite su enlace.
const PHONE_CONTACT = FOOTER_CONTACT.find(({ icon }) => icon === "phone");
const WHATSAPP_CONTACT = FOOTER_CONTACT.find(({ icon }) => icon === "whatsapp");
// Sin subrayado en reposo: solo al pasar el ratón o con el foco.
const CONTACT_LINK =
  "rounded-sm font-medium text-white underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
// Días abreviados + horas: caben en dos columnas incluso a 320 px.
const SCHEDULE_GRID = "grid grid-cols-[auto_1fr] gap-x-4 gap-y-1";
const SCHEDULE_TITLE =
  "text-xs font-medium tracking-wide text-zinc-400 uppercase";
const SCHEDULE_TIME =
  "text-michi-aqua text-sm font-medium whitespace-nowrap tabular-nums";

// Días abreviados a la vista; el nombre completo, para lectores de pantalla.
function ScheduleDays({
  days,
  shortDays,
}: {
  days: string;
  shortDays: string;
}) {
  return (
    <>
      <span aria-hidden="true">{shortDays}</span>
      <span className="sr-only">{days}</span>
    </>
  );
}

// Spec 004 T7 — Ranura opcional para la sección inferior de reseñas
// (RF-3, RF-11): se renderiza como hermana DESPUÉS de la sección 003,
// nunca dentro del bloque mapa + panel; la 003 queda intacta y no se
// desplaza. Con ranura nula no se pinta nada (omisión limpia).
export default function LocationPage({
  reviewsSlot = null,
}: {
  reviewsSlot?: ReactNode;
}) {
  return (
    <>
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-6 md:pb-8">
        <header className="flex flex-col items-center gap-3 rounded-lg bg-linear-to-b from-black/60 via-black/40 via-80% to-transparent px-4 py-8 text-center md:py-10">
          <div className="flex w-full items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-[#f5efe0]/50 min-[400px]:block sm:w-16"
            />
            <p className="text-sm font-semibold tracking-[0.35em] text-[#f5efe0] uppercase">
              Michi Sushi Bar
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-[#f5efe0]/50 min-[400px]:block sm:w-16"
            />
          </div>
          <h1
            className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-white uppercase [text-shadow:0_2px_12px_rgba(0,0,0,0.5)] md:text-5xl`}
          >
            Estamos en Granada
          </h1>
          <p className="max-w-xl text-lg text-white/80 md:text-xl">
            Consulte las opiniones de nuestros clientes en Google, nuestro
            horario y cómo llegar a Michi Sushi Bar, en Granada.
          </p>
          <span
            aria-hidden="true"
            className="bg-linear-to-r from-transparent via-michi-aqua to-transparent mx-auto mt-4 block h-0.5 w-28 rounded-full"
          />
        </header>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="h-96 overflow-hidden rounded-lg border border-white/10 shadow-2xl lg:h-auto lg:min-h-112">
            <GoogleMaps />
          </div>

          <aside className="flex flex-col gap-6 rounded-lg border border-white/10 bg-black/50 p-6 backdrop-blur-md">
            <div className="flex gap-4">
              <div className="bg-michi-aqua/15 text-michi-aqua flex size-10 shrink-0 items-center justify-center rounded-full">
                <MapPin className="size-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-semibold text-white">Dirección</h2>
                <p className="text-sm text-zinc-300">{MICHI_ADDRESS}</p>
                <Button
                  asChild
                  size="lg"
                  className="btn-michi-glow mt-2 w-fit bg-primary font-semibold hover:bg-primary!"
                >
                  <a
                    href={MICHI_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation className="size-4" aria-hidden="true" />
                    Cómo llegar
                    <span className="sr-only">
                      (se abre en una pestaña nueva)
                    </span>
                  </a>
                </Button>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-michi-aqua/15 text-michi-aqua flex size-10 shrink-0 items-center justify-center rounded-full">
                <Clock className="size-5" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <h2 className="font-semibold text-white">Horario</h2>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className={SCHEDULE_TITLE}>{SCHEDULE.breakfast.title}</h3>
                  {SCHEDULE.breakfast.rows.map(({ days, shortDays, time }) => (
                    <p key={days} className="text-sm text-zinc-300">
                      <ScheduleDays days={days} shortDays={shortDays} />
                      <span aria-hidden="true"> · </span>
                      <span className={SCHEDULE_TIME}>{time}</span>
                    </p>
                  ))}
                </div>
                <h3 className={`mt-1 ${SCHEDULE_TITLE}`}>
                  {SCHEDULE.sushiBar.title}
                </h3>
                <dl className={SCHEDULE_GRID}>
                  {SCHEDULE.sushiBar.rows.map(({ days, shortDays, services }) => (
                    <div key={days} className="contents">
                      <dt className="text-sm text-zinc-300">
                        <ScheduleDays days={days} shortDays={shortDays} />
                      </dt>
                      <dd className="flex flex-col">
                        {services.map(({ time }) => (
                          <span key={time} className={SCHEDULE_TIME}>
                            {time}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
                {SCHEDULE.closed.length > 0 && (
                  <dl className={`mt-1 ${SCHEDULE_GRID}`}>
                    {/* Cerrados con el nombre completo, sin abreviar. */}
                    {SCHEDULE.closed.map(({ days, status }) => (
                      <div key={days} className="contents">
                        <dt className="text-sm text-zinc-300">{days}</dt>
                        <dd className="text-sm font-semibold text-red-700">
                          {status}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-michi-aqua/15 text-michi-aqua flex size-10 shrink-0 items-center justify-center rounded-full">
                <Phone className="size-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-semibold text-white">Contacto</h2>
                {PHONE_CONTACT && (
                  <p className="text-sm text-zinc-300">
                    Llámenos al{" "}
                    <a href={PHONE_CONTACT.href} className={CONTACT_LINK}>
                      {PHONE_CONTACT.display ?? PHONE_CONTACT.label}
                    </a>
                  </p>
                )}
                {WHATSAPP_CONTACT && (
                  <p className="text-sm text-zinc-300">
                    Contáctenos por{" "}
                    <a
                      href={WHATSAPP_CONTACT.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={CONTACT_LINK}
                    >
                      {WHATSAPP_CONTACT.label}
                      <span className="sr-only">
                        {" "}
                        (se abre en una pestaña nueva)
                      </span>
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="mt-auto flex flex-col">
              <Button
                asChild
                size="lg"
                className="btn-michi-glow bg-primary font-semibold hover:bg-primary!"
              >
                <Link href="/reservation">Reserva ahora</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>
      {reviewsSlot}
    </>
  );
}
