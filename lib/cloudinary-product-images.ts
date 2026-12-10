/** Solo servidor. Cliente HTTP firmado para gestionar fotos de producto en Cloudinary. */
import { createHash } from "node:crypto";
import {
  buildCloudinaryPublicId,
  CLOUDINARY_PRODUCTS_FOLDER,
  type ProductImageVersions,
  sanitizeProductImageName,
} from "@/common/utils/product-image";

export const CLOUDINARY_IMAGES_CACHE_TAG = "cloudinary-product-images";
const ADMIN_LIST_TIMEOUT_MS = 5000;
const ADMIN_LIST_REVALIDATE_SECONDS = 300;
const ADMIN_LIST_MAX_PAGES = 5;

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface CloudinaryDeps {
  config?: CloudinaryConfig;
  fetcher?: typeof fetch;
  nowMs?: () => number;
}

export type RenameCloudinaryImageResult =
  | "renamed"
  | "missing"
  | "exists"
  | "error";

export function parseCloudinaryUrl(url: string): CloudinaryConfig | null {
  const match = url
    .trim()
    .match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (!match) return null;
  const apiKey = decodeURIComponent(match[1]).trim();
  const apiSecret = decodeURIComponent(match[2]).trim();
  const cloudName = match[3].trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function loadCloudinaryConfig(): CloudinaryConfig {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }

  const parsed = parseCloudinaryUrl(process.env.CLOUDINARY_URL ?? "");
  if (parsed) {
    return {
      cloudName: cloudName || parsed.cloudName,
      apiKey: apiKey || parsed.apiKey,
      apiSecret: apiSecret || parsed.apiSecret,
    };
  }

  throw new Error(
    "Faltan las credenciales de Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).",
  );
}

export function signCloudinaryParams(
  params: Record<string, string>,
  apiSecret: string,
): string {
  const stringToSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(`${stringToSign}${apiSecret}`)
    .digest("hex");
}

function buildSignedForm(
  signedParams: Record<string, string>,
  config: CloudinaryConfig,
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(signedParams)) {
    form.set(key, value);
  }
  form.set("api_key", config.apiKey);
  form.set("signature", signCloudinaryParams(signedParams, config.apiSecret));
  return form;
}

function currentTimestampSeconds(nowMs: () => number): string {
  return Math.floor(nowMs() / 1000).toString();
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: { message?: string } };
    return data?.error?.message ?? "";
  } catch {
    return "";
  }
}

export async function uploadCloudinaryProductImage(
  productName: string,
  webpBuffer: Buffer,
  deps?: CloudinaryDeps,
): Promise<boolean> {
  const config = deps?.config ?? loadCloudinaryConfig();
  const fetcher = deps?.fetcher ?? fetch;
  const publicId = buildCloudinaryPublicId(productName);
  const displayName = sanitizeProductImageName(productName).normalize("NFC");
  const timestamp = currentTimestampSeconds(deps?.nowMs ?? Date.now);

  const form = buildSignedForm(
    {
      display_name: displayName,
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      timestamp,
    },
    config,
  );
  const fileName = `${publicId.split("/").pop() ?? "product"}.webp`;
  form.set(
    "file",
    new Blob([new Uint8Array(webpBuffer)], { type: "image/webp" }),
    fileName,
  );

  const response = await fetcher(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    { method: "POST", body: form },
  );
  if (!response.ok) {
    const msg = await readErrorMessage(response);
    console.error(
      `Error al subir imagen a Cloudinary (${response.status}): ${msg}`,
    );
    return false;
  }
  return true;
}

export async function deleteCloudinaryProductImage(
  productName: string,
  deps?: CloudinaryDeps,
): Promise<boolean> {
  const config = deps?.config ?? loadCloudinaryConfig();
  const fetcher = deps?.fetcher ?? fetch;
  const publicId = buildCloudinaryPublicId(productName);
  const timestamp = currentTimestampSeconds(deps?.nowMs ?? Date.now);

  const form = buildSignedForm(
    {
      invalidate: "true",
      public_id: publicId,
      timestamp,
    },
    config,
  );

  const response = await fetcher(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
    { method: "POST", body: form },
  );
  if (!response.ok) {
    const msg = await readErrorMessage(response);
    console.error(
      `Error al eliminar imagen en Cloudinary (${response.status}): ${msg}`,
    );
    return false;
  }
  const body = (await response.json()) as { result?: string };
  return body.result === "ok" || body.result === "not found" || body.result === "not_found";
}

export async function renameCloudinaryProductImage(
  oldName: string,
  newName: string,
  deps?: CloudinaryDeps,
): Promise<RenameCloudinaryImageResult> {
  const fromPublicId = buildCloudinaryPublicId(oldName);
  const toPublicId = buildCloudinaryPublicId(newName);
  if (fromPublicId === toPublicId) {
    return "renamed";
  }

  const config = deps?.config ?? loadCloudinaryConfig();
  const fetcher = deps?.fetcher ?? fetch;
  const timestamp = currentTimestampSeconds(deps?.nowMs ?? Date.now);

  const form = buildSignedForm(
    {
      from_public_id: fromPublicId,
      invalidate: "true",
      overwrite: "false",
      timestamp,
      to_public_id: toPublicId,
    },
    config,
  );

  const response = await fetcher(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/rename`,
    { method: "POST", body: form },
  );
  if (response.ok) return "renamed";

  const message = (await readErrorMessage(response)).toLowerCase();
  if (response.status === 404 || message.includes("not found")) {
    return "missing";
  }
  if (message.includes("already exists")) {
    return "exists";
  }
  console.error(
    `Error al renombrar imagen en Cloudinary (${response.status}): ${message}`,
  );
  return "error";
}

function tryLoadCloudinaryConfig(
  override?: CloudinaryConfig,
): CloudinaryConfig | null {
  if (override) return override;
  try {
    return loadCloudinaryConfig();
  } catch {
    return null;
  }
}

type CloudinaryResourceItem = {
  public_id?: unknown;
  version?: unknown;
};

type CloudinaryResourcesResponse = {
  resources?: CloudinaryResourceItem[];
  next_cursor?: unknown;
};

/**
 * Obtiene el mapa `public_id -> version` de las fotos en `products/` mediante
 * la Admin API de Cloudinary (cacheado con etiqueta para invalidar tras editar).
 * Devuelve `null` si el listado es desconocido (sin credenciales, error de
 * cualquier página, excepción/timeout o lista truncada); un mapa (aunque esté
 * vacío) solo si la lista es completa.
 */
export async function fetchCloudinaryProductImageVersions(
  deps?: CloudinaryDeps & { revalidateSeconds?: number },
): Promise<ProductImageVersions | null> {
  const config = tryLoadCloudinaryConfig(deps?.config);
  if (!config) return null;

  const fetcher = deps?.fetcher ?? fetch;
  const revalidate = deps?.revalidateSeconds ?? ADMIN_LIST_REVALIDATE_SECONDS;
  const auth = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString(
    "base64",
  );
  const versions: ProductImageVersions = {};
  let cursor = "";

  try {
    for (let page = 0; page < ADMIN_LIST_MAX_PAGES; page++) {
      const params = new URLSearchParams({
        prefix: `${CLOUDINARY_PRODUCTS_FOLDER}/`,
        max_results: "500",
      });
      if (cursor) params.set("next_cursor", cursor);

      const url = `https://api.cloudinary.com/v1_1/${config.cloudName}/resources/image/upload?${params.toString()}`;
      const response = await fetcher(url, {
        headers: { Authorization: `Basic ${auth}` },
        signal: AbortSignal.timeout(ADMIN_LIST_TIMEOUT_MS),
        next: {
          revalidate,
          tags: [CLOUDINARY_IMAGES_CACHE_TAG],
        },
      } as RequestInit);

      if (!response.ok) {
        console.error(
          `Error al listar versiones en Cloudinary (${response.status})`,
        );
        return null;
      }

      const data = (await response.json()) as CloudinaryResourcesResponse;
      for (const item of data.resources ?? []) {
        if (
          typeof item.public_id === "string" &&
          (typeof item.version === "number" || typeof item.version === "string")
        ) {
          versions[item.public_id] = String(item.version);
        }
      }

      if (typeof data.next_cursor !== "string" || !data.next_cursor) {
        return versions;
      }
      cursor = data.next_cursor;
    }
    console.error(
      `Listado de versiones en Cloudinary truncado (más de ${ADMIN_LIST_MAX_PAGES} páginas)`,
    );
    return null;
  } catch (error) {
    console.error("Error al consultar versiones en Cloudinary:", error);
    return null;
  }
}
