// Recorte de una línea de texto (spec 012, RF-40, RF-42; plan D13): está
// recortada solo si su contenido es más ancho que la caja visible.
export function isTextTruncated(
  box: { scrollWidth: number; clientWidth: number } | null,
): boolean {
  if (!box) return false;
  return box.scrollWidth > box.clientWidth;
}
