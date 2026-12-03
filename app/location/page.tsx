import LocationPage from "@/common/components/pages/location/LocationPage";
import GoogleReviews from "@/common/components/ui/location/GoogleReviews";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ubicación",
  description: "Encuéntranos en Granada: Calle Gutierre Tibón 8, local 2. Consulta cómo llegar, nuestros horarios de apertura y ven a disfrutar del mejor sushi bar.",
  alternates: { canonical: "/location" },
};

// Spec 004 T21 (RF-3, RF-11, RF-21): la página no espera a Google; las reseñas
// se cargan en el navegador tras pintarla.
export default function LocationDashboard() {
  return <LocationPage reviewsSlot={<GoogleReviews />} />;
}
