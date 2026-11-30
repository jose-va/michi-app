// Activación en la misma pestaña (spec 012, RF-1 y RF-2): clic principal sin
// modificadores. Enter sobre un enlace genera un `click` con `button === 0`.

export type ActivationEvent = {
  button: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

export function isSameTabActivation(event: ActivationEvent): boolean {
  return (
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
