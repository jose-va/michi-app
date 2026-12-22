export interface BackdropRect {
  top: number;
  bottom: number;
}

export const CHRISTMAS_SECTION_ID = "seccion-navidad";

/**
 * Degradado del velo oscuro compartido por la home (`ChristmasScrollBackdrop`)
 * y las páginas con velo fijo (`PageDarkBackdrop`, p. ej. /about).
 */
export const DARK_BACKDROP_GRADIENT_CLASS =
  "bg-[radial-gradient(ellipse_at_center,rgba(8,6,5,0.94)_0%,rgba(3,2,2,1)_100%)]";

/** Opacidad máxima del velo oscuro (oscurecimiento profundo ~80–86 % con viñeta suave). */
export const CHRISTMAS_BACKDROP_MAX_OPACITY = 0.86;

/**
 * Distancia de transición expresada como fracción del alto del viewport desde el centro.
 * Con 0.5 el oscurecimiento arranca justo al entrar por el borde inferior y termina al salir por el superior.
 */
export const CHRISTMAS_BACKDROP_RAMP_RATIO = 0.5;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Calcula el progreso normalizado [0, 1] del oscurecimiento según la cercanía
 * de la sección al centro vertical del viewport.
 * - 0 cuando la sección está fuera del viewport.
 * - 1 mientras el centro del viewport recorre la sección (válido tanto en escritorio como en móvil).
 * - Curva smoothstep en los tramos de entrada y salida.
 */
export function computeBackdropProgress(
  rect: BackdropRect,
  viewportHeight: number,
  rampRatio: number = CHRISTMAS_BACKDROP_RAMP_RATIO,
): number {
  if (
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    !Number.isFinite(rampRatio) ||
    rampRatio <= 0 ||
    !Number.isFinite(rect.top) ||
    !Number.isFinite(rect.bottom) ||
    rect.bottom <= rect.top
  ) {
    return 0;
  }

  const viewportCenter = viewportHeight / 2;
  const rampDistance = viewportHeight * rampRatio;

  let distance = 0;
  if (rect.top > viewportCenter) {
    distance = rect.top - viewportCenter;
  } else if (rect.bottom < viewportCenter) {
    distance = viewportCenter - rect.bottom;
  }

  const linear = clamp01(1 - distance / rampDistance);
  return smoothstep(linear);
}

export function computeBackdropOpacity(
  rect: BackdropRect,
  viewportHeight: number,
  maxOpacity: number = CHRISTMAS_BACKDROP_MAX_OPACITY,
): number {
  if (!Number.isFinite(maxOpacity) || maxOpacity <= 0) {
    return 0;
  }
  const safeMax = clamp01(maxOpacity);
  const progress = computeBackdropProgress(rect, viewportHeight);
  return Math.round(progress * safeMax * 1000) / 1000;
}

/**
 * Calcula el progreso normalizado [0, 1] del oscurecimiento global persistente
 * desde el pack especial de Navidad hasta el final de la página (spec 016, RF-8, RF-9):
 * - 0 cuando `#seccion-navidad` está por debajo de la zona de transición (hero/carrusel).
 * - Rampa smoothstep ascendente al acercarse al centro vertical del viewport.
 * - Constante en 1 cuando `rect.top <= viewportHeight / 2` (hasta el final de la página).
 */
export function computePersistentBackdropProgress(
  rect: BackdropRect,
  viewportHeight: number,
  rampRatio: number = CHRISTMAS_BACKDROP_RAMP_RATIO,
): number {
  if (
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    !Number.isFinite(rampRatio) ||
    rampRatio <= 0 ||
    !Number.isFinite(rect.top) ||
    !Number.isFinite(rect.bottom) ||
    rect.bottom <= rect.top
  ) {
    return 0;
  }

  const viewportCenter = viewportHeight / 2;
  if (rect.top <= viewportCenter) {
    return 1;
  }

  const rampDistance = viewportHeight * rampRatio;
  const linear = clamp01(1 - (rect.top - viewportCenter) / rampDistance);
  return smoothstep(linear);
}

export function computePersistentBackdropOpacity(
  rect: BackdropRect,
  viewportHeight: number,
  maxOpacity: number = CHRISTMAS_BACKDROP_MAX_OPACITY,
): number {
  if (!Number.isFinite(maxOpacity) || maxOpacity <= 0) {
    return 0;
  }
  const safeMax = clamp01(maxOpacity);
  const progress = computePersistentBackdropProgress(rect, viewportHeight);
  return Math.round(progress * safeMax * 1000) / 1000;
}
