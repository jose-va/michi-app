import { normalizeName } from "@/common/utils/product-query";

/**
 * Intención de paginación (RF-23): la paginación la marca con la clave de la
 * consulta destino y el listado nuevo la consume al montarse. Atrás/Adelante y
 * los filtros no marcan nada, así que no mueven ni la vista ni el foco.
 * Solo se guarda una intención (la última) en memoria del cliente, y cualquier
 * montaje del listado la borra, coincida o no la clave (D-5, CL-16): una
 * intención no aplicada nunca sobrevive a otro listado.
 */
export type PaginationIntentStore = {
  mark(key: string): void;
  consume(key: string): boolean;
};

export function createPaginationIntentStore(): PaginationIntentStore {
  let pending: string | null = null;
  return {
    mark(key) {
      pending = key;
    },
    consume(key) {
      const matches = pending !== null && pending === key;
      pending = null;
      return matches;
    },
  };
}

/** Instancia única del cliente. */
export const paginationIntent: PaginationIntentStore = createPaginationIntentStore();

/**
 * Teclado del grupo de chips (spec 014, RF-41, CL-49): izquierda/arriba → anterior,
 * derecha/abajo → siguiente, ambos con vuelta; Inicio → primero; Fin → último.
 * Devuelve `null` si la tecla no se gestiona (Intro y Espacio los gestiona el
 * propio botón) o si no hay chips.
 */
export function getNextChipIndex(index: number, key: string, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case "ArrowLeft":
    case "ArrowUp":
      return (index - 1 + count) % count;
    case "ArrowRight":
    case "ArrowDown":
      return (index + 1) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * Parada de Tab de la tira de chips (spec 014, RF-41, CL-49): mientras el foco
 * está dentro, el chip enfocado; si no, el elegido o, sin elegido, el primero.
 * Los índices fuera de rango se ignoran; sin chips, `-1`.
 */
export function getChipTabStop(count: number, selectedIndex: number, focusedIndex: number | null): number {
  if (count <= 0) return -1;
  const inRange = (index: number | null): index is number =>
    index !== null && Number.isInteger(index) && index >= 0 && index < count;
  if (inRange(focusedIndex)) return focusedIndex;
  if (inRange(selectedIndex)) return selectedIndex;
  return 0;
}

/**
 * Buscador (RF-27, CL-21): el campo se sincroniza con `name` de la dirección
 * solo si no coincide ya con lo tecleado (normalizado) y esa dirección no es
 * una de las que produjo la propia escritura y aún está pendiente.
 */
export function shouldSyncSearchInput(
  urlName: string,
  inputValue: string,
  pendingTyped: readonly string[],
): boolean {
  return normalizeName(inputValue) !== urlName && !pendingTyped.includes(urlName);
}
