import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "token";

export type SessionCookieStore = {
  delete: (name: string) => unknown;
};

export type GetSessionCookieStore = () => Promise<SessionCookieStore>;

/**
 * Borra la cookie de sesión. Devuelve `true` si se borró y `false` si falló.
 * En caso de fallo registra solo un mensaje genérico: nunca el error original,
 * que podría incluir el valor de la cookie (RNF-4).
 */
export async function clearSessionCookie(
  getStore: GetSessionCookieStore = cookies,
): Promise<boolean> {
  try {
    const store = await getStore();
    store.delete(SESSION_COOKIE_NAME);
    return true;
  } catch {
    console.error("No se ha podido cerrar la sesión.");
    return false;
  }
}
