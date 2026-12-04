import LocationPage from "@/common/components/pages/location/LocationPage";
import GoogleReviews from "@/common/components/ui/location/GoogleReviews";
import {
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";

const LOCATION_TITLE = "Dónde estamos, horario y opiniones";
const LOCATION_DESCRIPTION =
  "Michi Sushi en Granada: C/ Gutierre Tibón 8, 18011. Mira el horario, cómo llegar y las opiniones de nuestros clientes en Google. Reserva tu mesa online.";

// openGraph y twitter reemplazan los del layout: se repiten sus datos comunes.
export const metadata: Metadata = {
  title: LOCATION_TITLE,
  description: LOCATION_DESCRIPTION,
  alternates: { canonical: "/location" },
  openGraph: {
    ...sharedOpenGraph,
    title: withSiteName(LOCATION_TITLE),
    description: LOCATION_DESCRIPTION,
    url: "/location",
  },
  twitter: {
    ...sharedTwitter,
    title: withSiteName(LOCATION_TITLE),
    description: LOCATION_DESCRIPTION,
  },
};

// Spec 004 T21 (RF-3, RF-11, RF-21): la página no espera a Google; las reseñas
// se cargan en el navegador tras pintarla.
export default function LocationDashboard() {
  return <LocationPage reviewsSlot={<GoogleReviews />} />;
}
