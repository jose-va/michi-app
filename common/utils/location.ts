export type LatLng = { lat: number; lng: number };

export const MICHI_LOCATION: LatLng = {
  lat: 37.19745861183875,
  lng: -3.6019810999930373,
};

export const MICHI_ADDRESS =
  "C/ Gutierre Tibón, Santiago Lozano, 8, Local 2, 18011 Granada";

// Enlace corto de Google Maps para «Cómo llegar» en /location.
export const MICHI_DIRECTIONS_URL = "https://maps.app.goo.gl/uzubvbhbkfnazDZv9";

export function getEmbedUrl(location: LatLng = MICHI_LOCATION): string {
  return `https://maps.google.com/maps?q=${location.lat},${location.lng}&z=16&hl=es&output=embed`;
}
