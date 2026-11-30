export const LOGOUT_TIMEOUT_MS = 5000;

export type LogoutFlowDeps = {
  action: () => Promise<boolean>;
  onSuccess: () => void;
  onFailure: () => void;
  timeoutMs?: number;
  schedule?: (fn: () => void, ms: number) => unknown;
  cancel?: (handle: unknown) => void;
};

export type LogoutFlow = {
  /** Inicia un cierre. Devuelve `false` si ya hay uno en curso (RF-19). */
  start(): boolean;
  isPending(): boolean;
};

/**
 * Flujo puro del cierre de sesión: una sola petición en curso, carrera con un
 * límite de tiempo (a los `timeoutMs` o más cuenta como fallo) e identificador
 * de intento para ignorar respuestas tardías (RF-18 a RF-21, RF-24, RF-25).
 */
export function createLogoutFlow(deps: LogoutFlowDeps): LogoutFlow {
  const {
    action,
    onSuccess,
    onFailure,
    timeoutMs = LOGOUT_TIMEOUT_MS,
    schedule = (fn, ms) => setTimeout(fn, ms),
    cancel = (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
  } = deps;

  let attempt = 0;
  let pending = false;

  function start(): boolean {
    if (pending) return false;
    pending = true;
    const id = ++attempt;

    const isCurrent = () => id === attempt && pending;

    const finish = (ok: boolean) => {
      if (!isCurrent()) return;
      pending = false;
      cancel(handle);
      if (ok) onSuccess();
      else onFailure();
    };

    const handle = schedule(() => {
      if (!isCurrent()) return;
      pending = false;
      attempt++;
      onFailure();
    }, timeoutMs);

    let request: Promise<boolean>;
    try {
      request = Promise.resolve(action());
    } catch {
      request = Promise.resolve(false);
    }
    request.then(
      (ok) => finish(ok === true),
      () => finish(false),
    );

    return true;
  }

  return { start, isPending: () => pending };
}

export type LogoutControllerDeps = {
  action: () => Promise<boolean>;
  /** Guarda la marca de cierre correcto; si falla, la recarga sigue (RF-7). */
  markLoggedOut: () => void;
  reload: () => void;
  onPendingChange: (pending: boolean) => void;
  onError: () => void;
  timeoutMs?: number;
  schedule?: LogoutFlowDeps["schedule"];
  cancel?: LogoutFlowDeps["cancel"];
};

export type LogoutController = LogoutFlow;

/**
 * Orquesta el flujo con la interfaz: al iniciar marca «ocupado»; al éxito,
 * marca de cierre y recarga (RF-3, RF-20); al fallo, vuelve a activable y
 * avisa (RF-21, RF-24). Las repeticiones no lanzan otra petición (RF-19).
 */
export function createLogoutController(deps: LogoutControllerDeps): LogoutController {
  const { markLoggedOut, reload, onPendingChange, onError, ...flowDeps } = deps;
  const flow = createLogoutFlow({
    ...flowDeps,
    onSuccess: () => {
      try {
        markLoggedOut();
      } catch {
        // Sin marca no hay aviso tras la recarga, pero la recarga sigue (RF-7).
      }
      reload();
    },
    onFailure: () => {
      onPendingChange(false);
      onError();
    },
  });
  return {
    start() {
      const started = flow.start();
      if (started) onPendingChange(true);
      return started;
    },
    isPending: flow.isPending,
  };
}
