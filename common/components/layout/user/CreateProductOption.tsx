"use client";

import { useProductDialog } from "@/common/components/pages/product/ProductDialogProvider";
import { useProfileSheet } from "./SideSheet";

// «Crear un producto» del panel de admin: cierra el panel y, cuando termina de
// cerrarse, abre la ventana del formulario; al cerrarla, el foco vuelve al
// disparador del perfil.
export default function CreateProductOption() {
  const { openProductDialog } = useProductDialog();
  const { closeSheetThen } = useProfileSheet();

  return (
    <button
      type="button"
      className="cursor-pointer text-left"
      onClick={() =>
        closeSheetThen((opener) => openProductDialog(undefined, opener))
      }
    >
      Crear un producto
    </button>
  );
}
