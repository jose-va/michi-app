"use client";

import { Button } from "@/shadcn/components/button";
import { logout } from "@/lib/server-actions";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shadcn/components/sheet";
import ProfileAvatar from "./ProfileAvatar";
import ProfileHeader from "./ProfileHeader";
import { User } from "@/common/types/user.types";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import {
  createLogoutController,
  type LogoutController,
} from "@/common/utils/logout-flow";
import { getTabStorage, writeTabFlag } from "@/common/utils/tab-flags";
import { SESSION_TEXTS } from "@/common/utils/session-notice";
import {
  buildProfileTriggerLabel,
  getRolePresentation,
} from "@/common/utils/profile-identity";

type AfterCloseAction = (opener: HTMLElement | null) => void;

// Permite a una opción del panel cerrarlo y ejecutar algo cuando el cierre
// termina (p. ej. abrir la ventana de producto sin que choquen los dos focus
// traps). Fuera del panel, la acción se ejecuta al momento.
const ProfileSheetContext = createContext<{
  closeSheetThen: (action: AfterCloseAction) => void;
}>({ closeSheetThen: (action) => action(null) });

export function useProfileSheet() {
  return useContext(ProfileSheetContext);
}

export function SideSheet({
  user,
  profileTabs,
}: {
  user: User;
  profileTabs: ReactNode;
}) {
  // Modal: con modal=true Radix monta DismissableLayer con
  // disableOutsidePointerEvents (body { pointer-events: none } inline) y
  // recupera overlay con blur + focus trap originales. El toast de sonner
  // vive fuera del diálogo, así que hereda el none: la regla
  // [data-sonner-toaster]{pointer-events:auto;} en globals.css (hijo
  // explícito gana a la herencia) re-activa el clic, y la exención de
  // onInteractOutside con preventDefault mantiene el panel abierto.
  const [open, setOpen] = useState(false);
  // D5: el estado del cierre vive aquí (SideSheet sigue montado aunque el
  // contenido del panel se desmonte al cerrarlo), así sobrevive a cerrar y
  // reabrir (RF-23). El bloqueo de doble petición está en el flujo puro.
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const controllerRef = useRef<LogoutController | null>(null);
  const logoutButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterFailureRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const afterCloseRef = useRef<AfterCloseAction | null>(null);

  const closeSheetThen = useCallback((action: AfterCloseAction) => {
    afterCloseRef.current = action;
    setOpen(false);
  }, []);
  const sheetContext = useMemo(() => ({ closeSheetThen }), [closeSheetThen]);

  useEffect(() => {
    if (!focusAfterFailureRef.current || isLoggingOut) return;
    focusAfterFailureRef.current = false;
    // RF-21: el foco vuelve a «Cerrar sesión» solo si el panel sigue abierto.
    if (open && !isLoggingOut) logoutButtonRef.current?.focus();
  }, [isLoggingOut, open]);

  const handleLogout = () => {
    // RF-18: el foco queda en el botón (Safari no lo enfoca al pulsar).
    logoutButtonRef.current?.focus();
    controllerRef.current ??= createLogoutController({
      action: logout,
      markLoggedOut: () => {
        writeTabFlag(getTabStorage(), "loggedOut", Date.now());
      },
      reload: () => window.location.reload(),
      onPendingChange: setIsLoggingOut,
      onError: () => {
        focusAfterFailureRef.current = true;
        toast.error(SESSION_TEXTS.logoutError);
      },
    });
    controllerRef.current.start();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen} modal={true}>
      <SheetTrigger asChild>
        <button
          type="button"
          ref={triggerRef}
          aria-label={buildProfileTriggerLabel(user.name, user.role)}
          className="-mr-2 flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
        >
          <ProfileAvatar user={user} />
        </button>
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        className="max-h-screen overflow-hidden"
        onCloseAutoFocus={(event) => {
          // Cierre pedido por una opción del panel: el panel ya está
          // desmontado (sin su focus trap) y la acción recibe el disparador
          // del perfil para devolverle el foco más tarde.
          const action = afterCloseRef.current;
          if (!action) return;
          afterCloseRef.current = null;
          event.preventDefault();
          action(triggerRef.current);
        }}
        onInteractOutside={(event) => {
          const target = event.target as HTMLElement | null;
          if (
            target?.closest?.(
              "[data-sonner-toast], [data-sonner-toaster]",
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <SheetClose asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={SESSION_TEXTS.closePanel}
            className="absolute top-3 right-3 size-11"
          >
            <XIcon aria-hidden="true" />
          </Button>
        </SheetClose>
        <SheetHeader className="shrink-0 pr-12 pb-2">
          <SheetTitle className="mb-2">
            {getRolePresentation(user.role).title}
          </SheetTitle>
          <ProfileHeader user={user} />
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <ProfileSheetContext.Provider value={sheetContext}>
            {profileTabs}
          </ProfileSheetContext.Provider>
        </div>
        <SheetFooter className="shrink-0">
          <Button
            ref={logoutButtonRef}
            type="button"
            variant="outline"
            aria-disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            onClick={isLoggingOut ? undefined : handleLogout}
            className="aria-disabled:cursor-progress aria-disabled:opacity-70"
          >
            {isLoggingOut ? SESSION_TEXTS.loggingOut : SESSION_TEXTS.logout}
          </Button>
          <span role="status" aria-live="polite" className="sr-only">
            {isLoggingOut ? SESSION_TEXTS.loggingOut : ""}
          </span>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
