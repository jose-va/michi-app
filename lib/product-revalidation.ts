import { revalidatePath } from "next/cache";

type Revalidate = (path: string, type: "layout") => void;

/**
 * Invalida toda la carta tras una acción de administración: el layout de
 * `/product` y todas las páginas bajo él (`/product` y `/product/<slug>`,
 * con cualquier consulta). Spec 014, RF-30.
 */
export function revalidateProductPages(
  revalidate: Revalidate = revalidatePath,
): void {
  revalidate("/product", "layout");
}
