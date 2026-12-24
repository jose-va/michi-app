import { Button } from "@/shadcn/components/button";
import GoogleMaps from "../../ui/location/GoogleMaps";
import { MICHI_ADDRESS, MICHI_DIRECTIONS_URL } from "@/common/utils/location";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, Navigation, Phone } from "lucide-react";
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
  "rounded-sm font-medium text-white underline-offset-4 transition-colors hover:text-michi-aqua hover:underline focus-visible:text-michi-aqua focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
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
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 pb-8 md:gap-10 md:pb-12">
        <header className="animate-location-header flex flex-col items-center gap-3 px-4 pt-6 pb-2 text-center motion-reduce:animate-none md:pt-10 md:pb-4">
          <div className="flex w-full items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-michi-sand/45 min-[400px]:block sm:w-16"
            />
            <p className="font-editorial text-xs font-normal tracking-[0.35em] text-michi-sand uppercase sm:text-sm">
              Michi Sushi Bar
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-michi-sand/45 min-[400px]:block sm:w-16"
            />
          </div>
          <h1
            className={`${montserrat.className} text-4xl font-extrabold tracking-tight text-balance text-white uppercase [text-shadow:0_2px_16px_rgba(0,0,0,0.6)] md:text-5xl`}
          >
            Estamos en Granada
          </h1>
          <p className="max-w-sm text-sm text-pretty text-zinc-200 md:max-w-md md:text-lg">
            Consulte cómo llegar, nuestro horario de apertura y las opiniones de los clientes.
          </p>
          <span
            aria-hidden="true"
            className="animate-hero-line primary-glow-line mx-auto mt-3 block h-0.5 w-40 rounded-full motion-reduce:animate-none"
          />
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr] lg:gap-8">
          <div className="animate-location-stage h-96 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/60 shadow-2xl ring-1 ring-white/5 ring-inset motion-reduce:animate-none lg:h-auto lg:min-h-[30rem]">
            <GoogleMaps />
          </div>

          <aside className="animate-location-panel flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10 bg-zinc-950/65 p-6 shadow-2xl ring-1 ring-white/5 ring-inset backdrop-blur-md motion-reduce:animate-none md:p-7">
            <div className="flex gap-4 pb-6">
              <div className="bg-michi-aqua/10 text-michi-aqua ring-michi-aqua/20 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
                <MapPin className="size-5" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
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

            <div className="flex gap-4 py-6">
              <div className="bg-michi-aqua/10 text-michi-aqua ring-michi-aqua/20 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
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
                        <dd className="text-sm font-semibold text-rose-400">
                          {status}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>

            <div className="flex gap-4 py-6">
              <div className="bg-michi-aqua/10 text-michi-aqua ring-michi-aqua/20 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
                <Phone className="size-5" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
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

            <div className="mt-auto flex flex-col pt-6">
              <Button
                asChild
                size="lg"
                className="group btn-michi-glow w-full bg-primary font-semibold hover:bg-primary!"
              >
                <Link href="/reservation">
                  <Calendar className="size-4" aria-hidden="true" />
                  Reservar una mesa
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>
      {reviewsSlot}
    </>
  );
}
