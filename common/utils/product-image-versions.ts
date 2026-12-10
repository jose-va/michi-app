import { toProductImageSlug } from "./product-image";

const knownProductImageVersions = new Map<string, string>();
// Presencia de foto conocida en cliente: `false` = el mapa de Cloudinary era
// conocido y no incluía el producto (no se pide la URL sin versión).
const knownProductImagePresence = new Map<string, boolean>();

export function syncProductImageVersion(
  name: string,
  version: string | undefined,
  hasPhoto?: boolean,
): void {
  const slug = toProductImageSlug(name);
  if (!slug) return;
  if (version?.trim()) {
    knownProductImageVersions.set(slug, version.trim());
  } else {
    knownProductImageVersions.delete(slug);
  }
  if (hasPhoto === undefined) {
    knownProductImagePresence.delete(slug);
  } else {
    knownProductImagePresence.set(slug, hasPhoto);
  }
}

export function getKnownProductImageVersion(name: string): string | undefined {
  const slug = toProductImageSlug(name);
  return slug ? knownProductImageVersions.get(slug) : undefined;
}

export function getKnownProductImagePresence(
  name: string,
): boolean | undefined {
  const slug = toProductImageSlug(name);
  return slug ? knownProductImagePresence.get(slug) : undefined;
}
