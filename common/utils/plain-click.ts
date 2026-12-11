/** Lo mínimo de un evento de clic que decide si es «clic normal». */
export type ClickLike = {
  button: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
};

/**
 * Clic normal sobre un enlace (spec 014, RF-35): botón principal, sin
 * modificadores y sin cancelar. Intro sobre un enlace también lo es; con
 * modificadores (o clic central, que no genera `click`) actúa el navegador.
 */
export function isPlainClick(event: ClickLike): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
