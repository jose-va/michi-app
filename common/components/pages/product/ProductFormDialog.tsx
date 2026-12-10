"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/shadcn/components/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/shadcn/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shadcn/components/dialog";
import {
  productFormSchema,
  ProductFormValues,
} from "@/common/types/product-form.types";
import { Form } from "@/shadcn/components/form";
import { Product } from "@/common/types/product.types";
import ProductForm from "../../forms/product/ProductForm";
import {
  createProduct,
  updateProduct,
  uploadProductImage,
  deleteProductImage,
  renameProductImage,
} from "@/lib/server-actions";
import {
  getProductImageSrc,
  planProductImageOperation,
  shouldDeleteOldProductImage,
  validateProductImageFile,
} from "@/common/utils/product-image";
import {
  getKnownProductImagePresence,
  getKnownProductImageVersion,
} from "@/common/utils/product-image-versions";
import { normalizeFeatured, normalizeVegan } from "@/common/utils/product-featured";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { montserrat } from "@/app/fonts/font";

// Ventana del formulario de producto. ProductDialogProvider la monta con una
// `key` nueva en cada apertura, así el formulario arranca siempre con los
// valores del producto sin reiniciarlo a mano.
export default function ProductFormDialog({
  open,
  onOpenChange,
  product,
  returnFocusTo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
  returnFocusTo?: HTMLElement | null;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      japaneseName: product?.japaneseName ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      mainCategory: product?.mainCategory ?? "",
      category: product?.category ?? "",
      allergens: product?.allergens ?? [],
      pieces: product?.pieces ?? 0,
      position: product?.position, // valor oculto: se reenvía en el PUT; se gestiona en base de datos
      featured: normalizeFeatured(product?.featured),
      vegan: normalizeVegan(product?.vegan),
    },
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);

  const handlePhotoSelect = (file: File | null) => {
    if (!file) {
      setPhotoFile(null);
      setPhotoError(null);
      return;
    }
    const validation = validateProductImageFile(file.name, file.size);
    if (!validation.ok) {
      setPhotoFile(null);
      setPhotoError(validation.error);
      return;
    }
    setPhotoFile(file);
    setPhotoError(null);
    setRemoveExistingPhoto(false);
  };

  const handleRemoveExistingPhoto = () => {
    setPhotoFile(null);
    setPhotoError(null);
    setRemoveExistingPhoto(true);
  };

  const handleRestoreExistingPhoto = () => {
    setRemoveExistingPhoto(false);
  };

  const savePhoto = async (productName: string): Promise<boolean> => {
    if (!photoFile) return true;
    const validation = validateProductImageFile(photoFile.name, photoFile.size);
    if (!validation.ok) {
      setPhotoError(validation.error);
      return false;
    }
    const photoData = new FormData();
    photoData.set("name", productName);
    photoData.set("photo", photoFile);
    return uploadProductImage(photoData);
  };

  const onSubmit = async (data: ProductFormValues) => {
    const payload = {
      ...data,
      featured: normalizeFeatured(data.featured),
      vegan: normalizeVegan(data.vegan),
    };
    if (product?.id) {
      const updated = await updateProduct(product.id, payload);
      if (updated) {
        const operation = planProductImageOperation({
          oldName: product.name,
          newName: data.name,
          hasNewPhoto: !!photoFile,
          removeExisting: removeExistingPhoto,
        });
        if (operation === "replace") {
          const photoSaved = await savePhoto(data.name);
          if (photoSaved) {
            if (shouldDeleteOldProductImage(product.name, data.name)) {
              // No crítico: si falla, el éxito de la edición no cambia.
              await deleteProductImage(product.name).catch(() => false);
            }
            toast.success("¡Se ha actualizado el producto!");
          } else {
            toast.success(
              "Producto actualizado, pero no se ha podido guardar la imagen."
            );
          }
        } else if (operation === "delete") {
          const photoDeleted = await deleteProductImage(product.name);
          if (photoDeleted) {
            toast.success("¡Se ha actualizado el producto!");
          } else {
            toast.success(
              "Producto actualizado, pero no se ha podido eliminar la imagen."
            );
          }
        } else if (operation === "rename") {
          const moved = await renameProductImage(product.name, data.name);
          if (moved === "exists") {
            toast.warning(
              "Producto actualizado, pero ya existe una imagen con el nuevo nombre; no se ha movido la foto."
            );
          } else if (moved === "error") {
            toast.warning(
              "Producto actualizado, pero no se ha podido mover la imagen."
            );
          } else {
            toast.success("¡Se ha actualizado el producto!");
          }
        } else {
          toast.success("¡Se ha actualizado el producto!");
        }
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error("No se ha podido actualizar el producto");
      }
    } else {
      const created = await createProduct(payload);
      if (created) {
        const photoSaved = await savePhoto(data.name);
        if (photoSaved) {
          toast.success("¡Se ha creado un nuevo producto!");
        } else {
          toast.success(
            "Producto creado, pero no se ha podido guardar la imagen."
          );
        }
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error("No se ha podido crear el producto");
      }
    }
  };

  const isSubmitting = form.formState.isSubmitting;

  // Mientras se guarda, ni Escape ni «Cancelar» ni «Cerrar formulario» cierran.
  const requestClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next && isSubmitting) return;
    onOpenChange(next);
  };

  // Al abrir, el foco va al primer campo del formulario (no al botón de cierre).
  const focusFirstField = (event: Event) => {
    const fields = formRef.current?.querySelectorAll<HTMLElement>(
      "button, input, select, textarea"
    );
    const first = Array.from(fields ?? []).find(
      (field) =>
        !field.hasAttribute("disabled") &&
        field.getAttribute("type") !== "hidden" &&
        field.getClientRects().length > 0
    );
    if (!first) return;
    event.preventDefault();
    first.focus();
  };

  // Al cerrar, el foco vuelve al disparador (lápiz o botón del perfil).
  const restoreFocus = (event: Event) => {
    if (!returnFocusTo?.isConnected) return;
    event.preventDefault();
    returnFocusTo.focus();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/70"
        className="top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-transparent p-0 ring-0 sm:max-w-none md:top-1/2 md:left-1/2 md:h-auto md:max-h-[90dvh] md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl"
        onOpenAutoFocus={focusFirstField}
        onCloseAutoFocus={restoreFocus}
        onInteractOutside={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (isSubmitting) event.preventDefault();
        }}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Cerrar formulario"
          aria-disabled={isSubmitting}
          onClick={requestClose}
          className="absolute top-3 right-3 z-10 size-11 aria-disabled:cursor-progress aria-disabled:opacity-70"
        >
          <XIcon aria-hidden="true" />
        </Button>
        <Card className="black-glassmorphism flex min-h-0 flex-1 flex-col rounded-none md:rounded-xl">
          <CardHeader className="shrink-0 pr-14">
            <DialogTitle
              className={`${montserrat.className} text-michi-aqua font-bold`}
            >
              {product ? "Modificar producto" : "Crear producto"}
            </DialogTitle>
            <DialogDescription className="max-w-3xs">
              {product
                ? "Rellene los siguientes campos para la modificación del producto"
                : "Rellene los siguientes campos para crear un nuevo producto"}
            </DialogDescription>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto">
            <Form {...form}>
              <form
                ref={formRef}
                id="form-product"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <ProductForm
                  form={form}
                  existingImageSrc={
                    // Sin foto conocida no se pide la URL sin versión (caché).
                    product &&
                    getKnownProductImagePresence(product.name) !== false
                      ? getProductImageSrc(
                          product.name,
                          getKnownProductImageVersion(product.name),
                        )
                      : null
                  }
                  existingImageAlt={
                    product
                      ? `Fotografía de ${product.name}`
                      : "Fotografía del producto"
                  }
                  photoFile={photoFile}
                  photoError={photoError}
                  onPhotoSelect={handlePhotoSelect}
                  existingRemoved={removeExistingPhoto}
                  onRemoveExisting={handleRemoveExistingPhoto}
                  onRestoreExisting={handleRestoreExistingPhoto}
                />
              </form>
            </Form>
          </CardContent>
          <CardFooter className="shrink-0">
            <div className="flex items-center gap-3">
              <Button
                type="submit"
                form="form-product"
                aria-disabled={isSubmitting}
                aria-busy={isSubmitting}
                onClick={(event) => {
                  if (isSubmitting) event.preventDefault();
                }}
                className="bg-primary hover:bg-primary! transition-all duration-300 hover:scale-105 hover:brightness-125 aria-disabled:cursor-progress aria-disabled:opacity-70"
              >
                {isSubmitting ? "Guardando…" : product ? "Modificar" : "Crear"}
              </Button>
              <Button
                type="button"
                className="transition-all duration-300 hover:scale-105 hover:brightness-125 aria-disabled:cursor-progress aria-disabled:opacity-70"
                variant="outline"
                aria-disabled={isSubmitting}
                onClick={requestClose}
              >
                Cancelar
              </Button>
            </div>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
