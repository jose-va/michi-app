/**
 * Carga diferida del mapa: avisa una sola vez cuando el elemento se acerca al
 * viewport. Si el navegador no tiene IntersectionObserver, avisa al instante.
 */

/** Margen para empezar a cargar antes de que el mapa llegue a la pantalla. */
export const MAP_LOAD_ROOT_MARGIN = "300px";

export interface NearViewportObserver {
  observe(element: Element): void;
  disconnect(): void;
}

export type NearViewportObserverCtor = new (
  callback: (entries: { isIntersecting: boolean }[]) => void,
  options?: { rootMargin?: string }
) => NearViewportObserver;

export function observeNearViewport(
  element: Element | null,
  onNear: () => void,
  ObserverCtor: NearViewportObserverCtor | undefined,
  rootMargin: string = MAP_LOAD_ROOT_MARGIN
): () => void {
  if (!element) return () => {};

  if (!ObserverCtor) {
    onNear();
    return () => {};
  }

  let done = false;
  const observer = new ObserverCtor(
    (entries) => {
      if (done || !entries.some((entry) => entry.isIntersecting)) return;
      done = true;
      observer.disconnect();
      onNear();
    },
    { rootMargin }
  );
  observer.observe(element);

  return () => {
    done = true;
    observer.disconnect();
  };
}
