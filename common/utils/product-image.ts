export const PRODUCT_IMAGE_DIR = "/images";
export const CLOUDINARY_PRODUCTS_FOLDER = "products";

export type ProductImageVersions = Record<string, string>;

export function toProductImageSlug(name: string): string {
  return sanitizeProductImageName(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildCloudinaryPublicId(productName: string): string {
  const slug = toProductImageSlug(productName);
  if (!slug) throw new Error("El nombre del producto es obligatorio");
  return `${CLOUDINARY_PRODUCTS_FOLDER}/${slug}`;
}

export function getProductImageVersion(
  versions: ProductImageVersions | null | undefined,
  name: string,
): string | undefined {
  if (!versions) return undefined;
  const slug = toProductImageSlug(name);
  if (!slug) return undefined;
  return versions[`${CLOUDINARY_PRODUCTS_FOLDER}/${slug}`];
}

/**
 * ¿Se debe pedir la foto del producto? Con el mapa desconocido (`null`:
 * sin credenciales, error o lista truncada) se intenta cargar como siempre;
 * con el mapa conocido, solo si su `public_id` está en él. Tras borrar una
 * foto nunca se pide la URL sin versión, que sirven en caché el CDN,
 * `/_next/image` y el navegador.
 */
export function hasProductPhoto(
  versions: ProductImageVersions | null | undefined,
  name: string,
): boolean {
  if (!versions) return true;
  const slug = toProductImageSlug(name);
  if (!slug) return false;
  return Object.hasOwn(versions, `${CLOUDINARY_PRODUCTS_FOLDER}/${slug}`);
}

/**
 * Resuelve la URL de la foto de producto en Cloudinary usando un slug
 * normalizado (insensible a mayúsculas, espacios y tildes) y, si se conoce,
 * la versión de Cloudinary para evitar caché obsoleta.
 */
export function resolveProductImageSrc(
  name: string,
  cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "",
  version?: string,
): string {
  const slug = toProductImageSlug(name);
  if (!slug) return `${PRODUCT_IMAGE_DIR}/.webp`;
  if (!cloudName) return `${PRODUCT_IMAGE_DIR}/${name}.webp`;
  const cleanVersion = version?.trim();
  const versionSegment = cleanVersion ? `/v${cleanVersion}` : "";
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto${versionSegment}/${CLOUDINARY_PRODUCTS_FOLDER}/${slug}`;
}

export function getProductImageSrc(name: string, version?: string): string {
  return resolveProductImageSrc(name, undefined, version);
}

export const PRODUCT_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

export const PRODUCT_IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
] as const;

export type ProductImageExtension = (typeof PRODUCT_IMAGE_EXTENSIONS)[number];

export function getProductImageExtension(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function needsHeicConversion(fileName: string): boolean {
  const ext = getProductImageExtension(fileName);
  return ext === "heic" || ext === "heif";
}

export function sanitizeProductImageName(name: string): string {
  return name
    .trim()
    .replace(/[\\/]/g, "")
    .replace(/\.\.+/g, "");
}

export function buildProductImageFileName(productName: string): string {
  const safe = sanitizeProductImageName(productName);
  if (!safe) throw new Error("El nombre del producto es obligatorio");
  return `${safe}.webp`;
}

export type ProductImageOperation = "none" | "rename" | "replace" | "delete";

/**
 * Decide qué hacer con la foto al editar un producto.
 * Prioridad: 1) foto nueva → "replace" (aunque removeExisting esté activo);
 * 2) removeExisting → "delete" (con el nombre VIEJO);
 * 3) nombre cambiado tras sanear/trim → "rename"; 4) si no, "none".
 */
export function planProductImageOperation(input: {
  oldName: string;
  newName: string;
  hasNewPhoto: boolean;
  removeExisting: boolean;
}): ProductImageOperation {
  if (input.hasNewPhoto) return "replace";
  if (input.removeExisting) return "delete";
  const changed =
    sanitizeProductImageName(input.oldName) !==
    sanitizeProductImageName(input.newName);
  return changed ? "rename" : "none";
}

/**
 * ¿Hay que borrar la foto antigua tras subir la nueva? Solo si cambia el
 * identificador normalizado en Cloudinary; cambios de mayúsculas o tildes
 * apuntan al mismo `public_id`.
 */
export function shouldDeleteOldProductImage(
  oldName: string,
  newName: string,
): boolean {
  const a = toProductImageSlug(oldName);
  const b = toProductImageSlug(newName);
  if (a && b) return a !== b;
  return (
    sanitizeProductImageName(oldName).toLowerCase() !==
    sanitizeProductImageName(newName).toLowerCase()
  );
}

export type ProductImageValidation =
  | { ok: true }
  | { ok: false; error: string };

export function validateProductImageFile(
  fileName: string,
  fileSize: number,
): ProductImageValidation {
  const ext = getProductImageExtension(fileName);
  if (
    !(PRODUCT_IMAGE_EXTENSIONS as readonly string[]).includes(ext) ||
    !ext
  ) {
    return {
      ok: false,
      error: "Formato no admitido. Usa JPG, PNG, WebP o HEIC.",
    };
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return { ok: false, error: "No se ha podido leer la imagen." };
  }
  if (fileSize > PRODUCT_IMAGE_MAX_BYTES) {
    return {
      ok: false,
      error: "La imagen supera los 10 MB. Elige una más pequeña.",
    };
  }
  return { ok: true };
}
