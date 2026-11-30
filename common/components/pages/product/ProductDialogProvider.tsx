"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useUser } from "@/common/components/provider/UserProvider";
import { getRolePresentation } from "@/common/utils/profile-identity";
import type { Product } from "@/common/types/product.types";
import ProductFormDialog from "./ProductFormDialog";

type OpenProductDialog = (product?: Product, opener?: HTMLElement | null) => void;

type ProductDialogContextValue = {
  openProductDialog: OpenProductDialog;
};

type ProductDialogState = {
  open: boolean;
  product?: Product;
  opener: HTMLElement | null;
  // Cambia en cada apertura: remonta el formulario con los valores del producto.
  session: number;
};

const ProductDialogContext = createContext<ProductDialogContextValue | null>(
  null
);

// Monta una sola ventana del formulario de producto para toda la aplicación;
// solo se muestra a administradores (regla única de rol en profile-identity).
export function ProductDialogProvider({ children }: { children: ReactNode }) {
  const user = useUser();
  const isAdmin = getRolePresentation(user?.role).isAdmin;
  const [state, setState] = useState<ProductDialogState>({
    open: false,
    opener: null,
    session: 0,
  });

  // Si deja de ser admin o cierra sesión con la ventana abierta, se cierra.
  if (!isAdmin && state.open) {
    setState((current) => ({ ...current, open: false }));
  }

  const openProductDialog = useCallback<OpenProductDialog>(
    (product, opener) => {
      if (!isAdmin) return;
      setState((current) => ({
        open: true,
        product,
        opener: opener ?? null,
        session: current.session + 1,
      }));
    },
    [isAdmin]
  );

  const handleOpenChange = useCallback((open: boolean) => {
    setState((current) => ({ ...current, open }));
  }, []);

  const value = useMemo(() => ({ openProductDialog }), [openProductDialog]);

  return (
    <ProductDialogContext.Provider value={value}>
      {children}
      {isAdmin ? (
        <ProductFormDialog
          key={state.session}
          open={state.open}
          onOpenChange={handleOpenChange}
          product={state.product}
          returnFocusTo={state.opener}
        />
      ) : null}
    </ProductDialogContext.Provider>
  );
}

export function useProductDialog(): ProductDialogContextValue {
  const context = useContext(ProductDialogContext);
  if (!context) {
    throw new Error(
      "useProductDialog debe usarse dentro de ProductDialogProvider"
    );
  }
  return context;
}
