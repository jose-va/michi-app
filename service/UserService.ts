import { cookies } from "next/headers";

type GetProfileOverrides = {
  token?: string;
  fetcher?: typeof fetch;
  timeoutMs?: number;
};

const PROFILE_TIMEOUT_MS = 5000;
const TIMEOUT = Symbol("profile-timeout");

export class UserService {
  private static backendUrl = process.env.BACKEND_URL;
  private static async authHeader(): Promise<HeadersInit> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    return {
      "Content-Type": "application/json",
      ...(token && { Cookie: `token=${token}` }),
    };
  }

  static async getProfile(overrides?: GetProfileOverrides) {
    const token = overrides
      ? overrides.token
      : (await cookies()).get("token")?.value;

    if (!token) return null;

    const fetcher = overrides?.fetcher ?? fetch;
    const timeoutMs = overrides?.timeoutMs ?? PROFILE_TIMEOUT_MS;
    const headers: HeadersInit = overrides
      ? { "Content-Type": "application/json", Cookie: `token=${token}` }
      : await this.authHeader();

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<typeof TIMEOUT>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(TIMEOUT);
      }, timeoutMs);
    });

    try {
      const result = await Promise.race([
        this.requestProfile(fetcher, headers, controller.signal),
        limit,
      ]);
      return result === TIMEOUT ? null : result;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  private static async requestProfile(
    fetcher: typeof fetch,
    headers: HeadersInit,
    signal: AbortSignal,
  ) {
    let response: Response;
    try {
      response = await fetcher(`${this.backendUrl}/auth/user`, {
        headers,
        signal,
      });
    } catch {
      return null;
    }

    if (response.status === 401) return null;

    if (!response.ok) {
      console.warn(
        `No se ha podido obtener el perfil del usuario (estado ${response.status})`
      );
      return null;
    }

    try {
      const data = await response.json();
      return data;
    } catch {
      if (signal.aborted) return null;
      console.warn("No se ha podido obtener el perfil del usuario");
      return null;
    }
  }

  static async markFavorite(user: string, product: string): Promise<boolean> {
    const url = `${this.backendUrl}/auth/user/${user}?productId=${product}`;
    const headers = await this.authHeader();

    const response = await fetch(url, {
      method: "PATCH",
      headers,
      redirect: "manual",
    });

    if (!response.ok) throw new Error("No se ha podido marcar como favorito");
    return true;
  }

  static async unmarkFavorite(user: string, product: string): Promise<boolean> {
    const response = await fetch(
      `${this.backendUrl}/auth/user/${user}?productId=${product}`,
      {
        method: "DELETE",
        headers: await this.authHeader(),
      }
    );

    if (!response.ok)
      throw new Error("No se ha podido desmarcar como favorito");
    return true;
  }
}
