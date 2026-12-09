/** Solo servidor. Cliente HTTP firmado para gestionar fotos de producto en Cloudinary. */
import { createHash } from "node:crypto";
import {
  buildCloudinaryPublicId,
  sanitizeProductImageName,
} from "@/common/utils/product-image";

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
