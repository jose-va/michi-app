import LocationPage from "@/common/components/pages/location/LocationPage";
import GoogleReviews from "@/common/components/ui/location/GoogleReviews";
import PageDarkBackdrop from "@/common/components/ui/PageDarkBackdrop";
import JsonLd from "@/common/components/JsonLd";
import { locationJsonLd } from "@/lib/schema";
import {
  LOCATION_DESCRIPTION,
  LOCATION_TITLE,
  sharedOpenGraph,
  sharedTwitter,
  withSiteName,
} from "@/lib/shared-metadata";
import { Metadata } from "next";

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
  return (
    <>
      <PageDarkBackdrop />
      <JsonLd data={locationJsonLd} />
      <LocationPage reviewsSlot={<GoogleReviews />} />
    </>
  );
}
