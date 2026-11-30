// Identidad del perfil: nombre/correo utilizables, inicial y regla única de rol
// (spec 012, RF-30, RF-33 a RF-35; plan D10 y D11).

// RegExp construida: con target ES2017, TypeScript rechaza el literal con /u y \p{…}.
const STARTS_WITH_LETTER = new RegExp("^\\p{L}", "u");

type GraphemeSegmenter = { segment(text: string): Iterable<{ segment: string }> };

function createSegmenter(): GraphemeSegmenter | null {
  const Segmenter = (Intl as unknown as {
    Segmenter?: new (locale: string, options: { granularity: "grapheme" }) => GraphemeSegmenter;
  }).Segmenter;
  return typeof Segmenter === "function" ? new Segmenter("es", { granularity: "grapheme" }) : null;
}

const segmenter = createSegmenter();

function graphemes(text: string): string[] {
  if (segmenter) return Array.from(segmenter.segment(text), (part) => part.segment);
  return Array.from(text);
}

function toUsableText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function getUsableName(name: unknown): string | null {
  return toUsableText(name);
}

export function getUsableEmail(email: unknown): string | null {
  return toUsableText(email);
}

function initialFrom(text: string): string | null {
  for (const grapheme of graphemes(text.normalize("NFC"))) {
    if (!STARTS_WITH_LETTER.test(grapheme)) continue;
    const upper = grapheme.toLocaleUpperCase("es");
    // «ß» → «SS» daría dos caracteres: se muestra la letra tal cual.
    return graphemes(upper).length === 1 ? upper : grapheme;
  }
  return null;
}

export function getInitial(name: unknown, email: unknown): string | null {
  const usableName = getUsableName(name);
  const fromName = usableName ? initialFrom(usableName) : null;
  if (fromName) return fromName;

  const usableEmail = getUsableEmail(email);
  if (!usableEmail) return null;
  const at = usableEmail.indexOf("@");
  const localPart = at === -1 ? usableEmail : usableEmail.slice(0, at);
  return initialFrom(localPart);
}

export type RolePresentation = {
  isAdmin: boolean;
  announced: "Administrador" | "Usuario";
  badge: "admin" | "user";
  panel: "admin" | "user";
  title: "Panel de administrador" | "¡Bienvenido!";
};

// Solo `ROLE_ADMIN` es administrador; vacío, desconocido o `ROLE_USER` → usuario.
export function getRolePresentation(role: unknown): RolePresentation {
  return role === "ROLE_ADMIN"
    ? {
        isAdmin: true,
        announced: "Administrador",
        badge: "admin",
        panel: "admin",
        title: "Panel de administrador",
      }
    : {
        isAdmin: false,
        announced: "Usuario",
        badge: "user",
        panel: "user",
        title: "¡Bienvenido!",
      };
}

export function buildProfileTriggerLabel(name: unknown, role: unknown): string {
  const usableName = getUsableName(name);
  const announced = getRolePresentation(role).announced;
  return usableName ? `Abrir perfil de ${usableName}, ${announced}` : `Abrir perfil, ${announced}`;
}
