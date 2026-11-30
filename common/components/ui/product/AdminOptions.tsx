"use client";

import { Pencil } from "lucide-react";
import { ProductDelete } from "./ProductDelete";
import ProductDeactivate from "./ProductDeactivate";
import ProductActivate from "./ProductActivate";
import { Product } from "@/common/types/product.types";
import { useProductDialog } from "@/common/components/pages/product/ProductDialogProvider";

export default function AdminOptions({ product }: { product: Product }) {
  const { openProductDialog } = useProductDialog();
  return (
    <>
      <button
        type="button"
        aria-label={`Modificar ${product.name}`}
        className="cursor-pointer rounded-sm opacity-50 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={(event) => openProductDialog(product, event.currentTarget)}
      >
        <Pencil aria-hidden="true" className="size-5 md:size-5" />
      </button>
      <ProductDelete id={product.id ?? ""} />
      {product.status ? (
        <ProductDeactivate id={product.id ?? ""} />
      ) : (
        <ProductActivate id={product.id ?? ""} />
      )}
    </>
  );
}
