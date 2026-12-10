import { toProductImageSlug } from "./product-image";

const knownProductImageVersions = new Map<string, string>();

export function syncProductImageVersion(
  name: string,
  version: string | undefined,
): void {
  const slug = toProductImageSlug(name);
  if (!slug) return;
  if (version?.trim()) {
    knownProductImageVersions.set(slug, version.trim());
  } else {
    knownProductImageVersions.delete(slug);
  }
}

export function getKnownProductImageVersion(name: string): string | undefined {
  const slug = toProductImageSlug(name);
  return slug ? knownProductImageVersions.get(slug) : undefined;
}
