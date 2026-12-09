/**
 * Sube las fotos .jpg/.jpeg de `public/sushi/` a Cloudinary en la carpeta `products/`.
 * Uso:
 *   node scripts/upload-sushi-to-cloudinary.mjs [--dry-run] [--limit=N]
 */
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, parse } from "node:path";

const SUSHI_DIR = join(process.cwd(), "public", "sushi");
const CLOUDINARY_FOLDER = "products";
const CONCURRENCY = 4;

function toProductSlug(name) {
  return name
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseEnvContent(content) {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

async function loadCloudinaryConfig() {
  let fileEnv = {};
  try {
    const content = await readFile(join(process.cwd(), ".env.local"), "utf8");
    fileEnv = parseEnvContent(content);
  } catch {
    // Si no existe .env.local, usa solo variables de entorno del proceso.
  }

  let cloudName =
    process.env.CLOUDINARY_CLOUD_NAME ?? fileEnv.CLOUDINARY_CLOUD_NAME ?? "";
  let apiKey = process.env.CLOUDINARY_API_KEY ?? fileEnv.CLOUDINARY_API_KEY ?? "";
  let apiSecret =
    process.env.CLOUDINARY_API_SECRET ?? fileEnv.CLOUDINARY_API_SECRET ?? "";

  const cloudinaryUrl =
    process.env.CLOUDINARY_URL ?? fileEnv.CLOUDINARY_URL ?? "";
  if ((!cloudName || !apiKey || !apiSecret) && cloudinaryUrl) {
    const match = cloudinaryUrl.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
    if (match) {
      apiKey ||= decodeURIComponent(match[1]);
      apiSecret ||= decodeURIComponent(match[2]);
      cloudName ||= match[3].trim();
    }
  }

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Faltan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY o CLOUDINARY_API_SECRET.",
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function signCloudinaryParams(params, apiSecret) {
  const stringToSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(`${stringToSign}${apiSecret}`)
    .digest("hex");
}

async function uploadOne(fileName, config) {
  const baseName = parse(fileName).name.normalize("NFC");
  const slug = toProductSlug(baseName);
  const publicId = `${CLOUDINARY_FOLDER}/${slug}`;
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signedParams = {
    display_name: baseName,
    invalidate: "true",
    overwrite: "true",
    public_id: publicId,
    timestamp,
  };
  const signature = signCloudinaryParams(signedParams, config.apiSecret);

  const fileBuffer = await readFile(join(SUSHI_DIR, fileName));
  const form = new FormData();
  form.set("file", new Blob([fileBuffer], { type: "image/jpeg" }), fileName);
  form.set("api_key", config.apiKey);
  form.set("timestamp", timestamp);
  form.set("public_id", publicId);
  form.set("display_name", baseName);
  form.set("overwrite", "true");
  form.set("invalidate", "true");
  form.set("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`;
  const response = await fetch(endpoint, { method: "POST", body: form });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Error subiendo ${fileName} (${response.status}): ${body}`);
  }
  const data = await response.json();
  return { fileName, publicId: data.public_id, secureUrl: data.secure_url };
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const limitArg = args.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.slice("--limit=".length)) : Infinity;

  const entries = await readdir(SUSHI_DIR);
  const files = entries
    .filter((name) => /\.jpe?g$/i.test(name))
    .sort()
    .slice(0, Number.isFinite(limit) && limit > 0 ? limit : undefined);

  const slugs = new Set();
  for (const fileName of files) {
    const slug = toProductSlug(parse(fileName).name);
    if (!slug || slugs.has(slug)) {
      throw new Error(`Slug inválido o duplicado para ${fileName}: "${slug}"`);
    }
    slugs.add(slug);
  }

  if (dryRun) {
    console.log(`Dry-run: ${files.length} archivos listos para ${CLOUDINARY_FOLDER}/`);
    for (const fileName of files) {
      const baseName = parse(fileName).name.normalize("NFC");
      console.log(`  ${fileName} -> ${CLOUDINARY_FOLDER}/${toProductSlug(baseName)}`);
    }
    return;
  }

  const config = await loadCloudinaryConfig();
  console.log(`Subiendo ${files.length} fotos a Cloudinary (${config.cloudName})...`);

  const uploaded = [];
  for (let i = 0; i < files.length; i += CONCURRENCY) {
    const batch = files.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map((f) => uploadOne(f, config)));
    for (const item of results) {
      uploaded.push(item);
      console.log(`[${uploaded.length}/${files.length}] ${item.fileName} -> ${item.publicId}`);
    }
  }

  console.log(`Completado: ${uploaded.length} fotos subidas.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
