import { getUsableName } from "@/common/utils/profile-identity";
import {
  consumeTabFlag,
  isFlagActive,
  removeTabFlag,
  type FlagStorage,
} from "@/common/utils/tab-flags";

export type TabFlagValues = { pendingLogin: string | null; loggedOut: string | null };

export type SessionNotice = { type: "success" | "error"; message: string };

// Textos aprobados (RF-36).
export const SESSION_TEXTS = {
  welcomeNamed: (name: string) =>
    `¡Hola, ${name}! Te damos la bienvenida a Michi.`,
  welcomeAnonymous: "Sesión iniciada. ¡Te damos la bienvenida a Michi!",
  loginError: "No se ha podido iniciar sesión. Inténtalo de nuevo",
  loggedOut: "Sesión cerrada. ¡Hasta pronto!",
  logoutError: "No se ha podido cerrar la sesión. Inténtalo de nuevo.",
  logout: "Cerrar sesión",
  loggingOut: "Cerrando sesión…",
  closePanel: "Cerrar panel",
} as const;

export function buildWelcomeMessage(name: string | null | undefined): string {
  const usable = getUsableName(name);
  return usable ? SESSION_TEXTS.welcomeNamed(usable) : SESSION_TEXTS.welcomeAnonymous;
}

export function resolveLoadOutcome(
  user: { name?: string | null } | null,
  flags: TabFlagValues,
  now: number,
): SessionNotice | null {
  const pendingLogin = isFlagActive(flags.pendingLogin, now);
  const loggedOut = isFlagActive(flags.loggedOut, now);

  if (pendingLogin) {
    return user
      ? { type: "success", message: buildWelcomeMessage(user.name) }
      : { type: "error", message: SESSION_TEXTS.loginError };
  }
  if (loggedOut && !user) {
    return { type: "success", message: SESSION_TEXTS.loggedOut };
  }
  return null;
}

// Carga completa (RF-4): lee y borra siempre las dos marcas y decide el aviso.
export function consumeLoadNotice(
  storage: FlagStorage | null,
  user: { name?: string | null } | null,
  now: number,
): SessionNotice | null {
  const flags: TabFlagValues = {
    pendingLogin: consumeTabFlag(storage, "pendingLogin"),
    loggedOut: consumeTabFlag(storage, "loggedOut"),
  };
  return resolveLoadOutcome(user, flags, now);
}

export type PageShowAction = { clearPendingLogin: boolean; reload: boolean };

// Restauración desde la caché de ida y vuelta (RF-15, RF-16).
export function decidePageShow(persisted: boolean, hasUser: boolean): PageShowAction {
  if (!persisted) return { clearPendingLogin: false, reload: false };
  return { clearPendingLogin: true, reload: hasUser };
}

export function handlePageShow(
  storage: FlagStorage | null,
  persisted: boolean,
  hasUser: boolean,
  reload: () => void,
): void {
  const action = decidePageShow(persisted, hasUser);
  if (action.clearPendingLogin) removeTabFlag(storage, "pendingLogin");
  if (action.reload) reload();
}
