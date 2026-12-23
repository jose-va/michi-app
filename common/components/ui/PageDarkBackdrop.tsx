import {
  CHRISTMAS_BACKDROP_MAX_OPACITY,
  DARK_BACKDROP_GRADIENT_CLASS,
} from "@/common/utils/christmas-backdrop";

const PAGE_BACKDROP_FADE_MS = 900;

/**
 * Velo oscuro fijo para páginas completas (/about, /location): el mismo degradado y la
 * misma opacidad máxima que el oscurecimiento de la home, sin depender del
 * scroll. Aparece con un fundido al cargar; con movimiento reducido, directo.
 * Componente de servidor: no añade JS al cliente.
 */
export default function PageDarkBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-[5] min-h-lvh"
      style={{ opacity: CHRISTMAS_BACKDROP_MAX_OPACITY }}
    >
      <div
        className={`animate-fade-in absolute inset-0 ${DARK_BACKDROP_GRADIENT_CLASS} motion-reduce:animate-none`}
        style={{
          animationDuration: `${PAGE_BACKDROP_FADE_MS}ms`,
          animationFillMode: "both",
        }}
      />
    </div>
  );
}
