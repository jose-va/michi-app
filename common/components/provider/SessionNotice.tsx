"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useUser } from "@/common/components/provider/UserProvider";
import { consumeLoadNotice, handlePageShow } from "@/common/utils/session-notice";
import { getTabStorage } from "@/common/utils/tab-flags";

// Sin salida visual (D8). Montado en el layout raíz: su montaje es una carga completa.
export default function SessionNotice() {
  const user = useUser();
  const hasUser = user !== null;
  const handled = useRef(false);

  useEffect(() => {
    // Un solo aviso por carga aunque el efecto se repita (StrictMode).
    if (handled.current) return;
    handled.current = true;
    const notice = consumeLoadNotice(getTabStorage(), user, Date.now());
    if (!notice) return;
    // sonner 2.0.8 reproduce al suscribirse los avisos activos (RF-17).
    if (notice.type === "success") toast.success(notice.message);
    else toast.error(notice.message);
  }, [user]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      handlePageShow(getTabStorage(), event.persisted, hasUser, () =>
        window.location.reload(),
      );
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [hasUser]);

  return null;
}
