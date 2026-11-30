// Marcas de sesión en el almacenamiento de la pestaña (sessionStorage).
// Solo guardan la hora de creación en ms: nunca nombre, correo, foto, rol ni token.

export const TAB_FLAG_KEYS = {
  pendingLogin: "michi.auth.pendingLogin",
  loggedOut: "michi.auth.loggedOut",
} as const;

export type TabFlagName = keyof typeof TAB_FLAG_KEYS;

export const FLAG_MAX_AGE_MS = 10 * 60 * 1000;

export type FlagStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const INTEGER_PATTERN = /^-?\d+$/;

export function getTabStorage(): FlagStorage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

export function writeTabFlag(
  storage: FlagStorage | null,
  name: TabFlagName,
  now: number,
): boolean {
  if (!storage || !Number.isSafeInteger(now)) return false;
  try {
    storage.setItem(TAB_FLAG_KEYS[name], String(now));
    return true;
  } catch {
    return false;
  }
}

export function consumeTabFlag(
  storage: FlagStorage | null,
  name: TabFlagName,
): string | null {
  if (!storage) return null;
  const key = TAB_FLAG_KEYS[name];
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    raw = null;
  }
  try {
    storage.removeItem(key);
  } catch {
    // Borrado fallido: la marca cuenta como inexistente (RF-8).
    return null;
  }
  return raw;
}

export function removeTabFlag(storage: FlagStorage | null, name: TabFlagName): void {
  if (!storage) return;
  try {
    storage.removeItem(TAB_FLAG_KEYS[name]);
  } catch {
    // Sin efecto visible (RNF-6).
  }
}

export function parseFlagTime(raw: string | null): number | null {
  if (raw === null || !INTEGER_PATTERN.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function isFlagActive(raw: string | null, now: number): boolean {
  const createdAt = parseFlagTime(raw);
  if (createdAt === null) return false;
  const age = now - createdAt;
  return age >= 0 && age < FLAG_MAX_AGE_MS;
}
