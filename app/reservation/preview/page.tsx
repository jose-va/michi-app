import AdminReservations from "@/common/components/pages/reservation/AdminReservations";
import ReservationListSkeleton from "@/common/components/skeletons/ReservationListSkeleton";
import PageDarkBackdrop from "@/common/components/ui/PageDarkBackdrop";
import {
  formatDayLabel,
  getTodayKey,
  resolveSelectedDateKey,
} from "@/common/utils/reservation-day";
import { UserService } from "@/service/UserService";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, ViewTransition } from "react";

export const metadata: Metadata = {
  title: "Gestión de reservas | Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ReservationPreview({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const user = await UserService.getProfile();
  if (!user) redirect("/");

  if (user.role === "ROLE_ADMIN") {
    // Carga diferida tras la guarda: el navegador de días solo existe para administración (RF-10).
    const { default: ReservationDayNavigator } = await import(
      "@/common/components/ui/reservation/ReservationDayNavigator"
    );
    const params = await searchParams;
    const raw = Array.isArray(params?.date) ? params.date[0] : params?.date;
    const today = getTodayKey(new Date(), "Europe/Madrid");
    const selected = resolveSelectedDateKey(raw, today);
    return (
      <>
        <PageDarkBackdrop />
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8 md:gap-8 md:pb-12">
          <ReservationDayNavigator
            date={selected}
            today={today}
            label={formatDayLabel(selected)}
          />
          {/* Solo se anima el listado del día; sin tipo (carga inicial,
              «Atrás» del navegador, URL directa) no hay animación. */}
          <ViewTransition
            key={selected}
            enter={{
              "day-forward": "step-forward",
              "day-back": "step-back",
              default: "none",
            }}
            exit={{
              "day-forward": "step-forward",
              "day-back": "step-back",
              default: "none",
            }}
            default="none"
          >
            <div>
              <Suspense fallback={<ReservationListSkeleton />} key={selected}>
                <AdminReservations date={selected} />
              </Suspense>
            </div>
          </ViewTransition>
        </section>
      </>
    );
  }
  if (user.role === "ROLE_USER") redirect("/reservation");
  // Guarda final: sin rol contemplado no se renderiza nada; redirigir a la
  // raíz como sin sesión (RF-10: no administración no ve navegador ni listado).
  redirect("/");
}
