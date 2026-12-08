"use client";

import { PackageCheck } from "lucide-react";
import { activateProducts } from "@/lib/server-actions";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shadcn/components/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shadcn/components/alert-dialog";

export default function ActivateAllButton() {
  const handleActivate = async () => {
    const result = await activateProducts();
    if (!result) toast.error("No se han podido activar los productos");
    else toast.success("¡Se han activado todos los productos!");
  };

  // Tooltip normal de Radix; el botón abre un aviso de confirmación y solo
  // «Activar» ejecuta la acción (Escape, «Cancelar» o fuera cierran sin más).
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              aria-label="Activar todos los productos"
              className="cursor-pointer rounded-sm bg-transparent p-0 text-yellow-400 hover:scale-105 transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <PackageCheck aria-hidden="true" className="size-8" />
            </button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Activar todos los productos</TooltipContent>
      </Tooltip>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-yellow-400/10 text-yellow-400">
            <PackageCheck />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Activar todos los productos?</AlertDialogTitle>
          <AlertDialogDescription>
            Todos los productos desactivados volverán a mostrarse a los clientes en la carta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="outline">Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleActivate} className="bg-yellow-500/80 hover:bg-yellow-500/90 hover:brightness-105">Activar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
