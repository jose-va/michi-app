export type LatLng = { lat: number; lng: number };

export const MICHI_LOCATION: LatLng = {
  lat: 37.19745861183875,
  lng: -3.6019810999930373,
};

export const MICHI_ADDRESS =
  "C/ Gutierre Tibón, Santiago Lozano, 8, Local 2, 18011 Granada";

// Destino de «Cómo llegar»: nombre del negocio + dirección en texto. No usar
// coordenadas (Google Maps las convierte en el negocio más cercano, que no es
// Michi) ni enlaces cortos maps.app.goo.gl (conservan la ruta con la que se
// crearon).
export const MICHI_DIRECTIONS_DESTINATION = `Michi Sushi Granada, ${MICHI_ADDRESS}`;

// «Cómo llegar» en /location: sin origen, para que Google Maps parta de la
// ubicación del usuario.
export const MICHI_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MICHI_DIRECTIONS_DESTINATION)}`;

export function getEmbedUrl(location: LatLng = MICHI_LOCATION): string {
  return `https://maps.google.com/maps?q=${location.lat},${location.lng}&z=16&hl=es&output=embed`;
}
