/**
 * Lista propia de robots identificados por su agente de usuario (spec 004, RF-16 y RNF-10;
 * plan §3.3 y D5).
 *
 * Tres categorías: buscadores (incluidos los de IA OAI-SearchBot, PerplexityBot y
 * DuckAssistBot, por decisión del usuario), vistas previas de redes sociales y mensajería,
 * y monitorización/disponibilidad. No se incluyen los rastreadores de entrenamiento de IA
 * (GPTBot, ClaudeBot, CCBot, meta-externalagent…) ni Lighthouse/PageSpeed: cuentan como
 * visita. Los tokens evitan coincidir con navegadores integrados en apps (p. ej.
 * `linkedinbot` y no `linkedin`, `pinterestbot` y no `pinterest`).
 */

const SEARCH_ENGINES = [
  "googlebot",
  "google-inspectiontool",
  "googleother",
  "storebot-google",
  "adsbot-google",
  "mediapartners-google",
  "apis-google",
  "feedfetcher-google",
  "bingbot",
  "bingpreview",
  "msnbot",
  "adidxbot",
  "yandex(bot|images|mobilebot)",
  "baiduspider",
  "duckduckbot",
  "duckassistbot",
  "slurp",
  "applebot",
  "petalbot",
  "sogou",
  "seznambot",
  "qwantbot|qwantify",
  "naver|yeti",
  "oai-searchbot",
  "perplexitybot",
];

const LINK_PREVIEWS = [
  "facebookexternalhit",
  "facebot",
  "facebookcatalog",
  "whatsapp",
  "twitterbot",
  "linkedinbot",
  "slackbot",
  "telegrambot",
  "discordbot",
  "pinterestbot",
  "pinterest/0\\.",
  "redditbot",
  "skypeuripreview",
  "embedly",
  "vkshare",
  "viber",
  "snapchat",
  "iframely",
];

const MONITORING = [
  "uptimerobot",
  "pingdom",
  "statuscake",
  "site24x7",
  "better ?uptime",
  "freshping",
  "uptime-kuma",
  "checkly",
  "newrelicpinger",
  "datadogsynthetics",
  "googlestackdrivermonitoring",
  "hetrixtools",
  "updown\\.io",
];

export const BOT_PATTERNS: readonly RegExp[] = [
  ...SEARCH_ENGINES,
  ...LINK_PREVIEWS,
  ...MONITORING,
].map((source) => new RegExp(source, "i"));

/** Sin agente de usuario (`null`, `undefined` o vacío) no es robot identificado. */
export function isIdentifiedBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_PATTERNS.some((pattern) => pattern.test(userAgent));
}
