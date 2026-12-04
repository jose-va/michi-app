export type LatLng = { lat: number; lng: number };

export const MICHI_LOCATION: LatLng = {
  lat: 37.19745861183875,
  lng: -3.6019810999930373,
};

export const MICHI_ADDRESS =
  "C/ Gutierre Tibón, Santiago Lozano, 8, Local 2, 18011 Granada";

// «Cómo llegar» en /location: direcciones a MICHI_LOCATION sin origen, para que
// Google Maps parta de la ubicación del usuario (no usar enlaces cortos
// maps.app.goo.gl: conservan la ruta con la que se crearon).
export const MICHI_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${MICHI_LOCATION.lat},${MICHI_LOCATION.lng}`;

export function getEmbedUrl(location: LatLng = MICHI_LOCATION): string {
  return `https://maps.google.com/maps?q=${location.lat},${location.lng}&z=16&hl=es&output=embed`;
}
