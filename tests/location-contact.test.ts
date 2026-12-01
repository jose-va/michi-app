import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { FOOTER_CONTACT } from "@/common/components/layout/footer-links";

const source = readFileSync(
  path.join(
    process.cwd(),
    "common/components/pages/location/LocationPage.tsx",
  ),
  "utf8",
);

const contactStart = source.indexOf(">Contacto</h2>");
const scheduleStart = source.indexOf(">Horario</h2>");
const reserveStart = source.indexOf("Reserva ahora");
// Bloque «Contacto»: desde su h2 hasta el contenedor de botones.
const contactBlock = source.slice(contactStart, reserveStart);

describe("Bloque «Contacto» del panel lateral de /location", () => {
  it("importa Phone de lucide-react y lo usa como icono decorativo", () => {
    assert.match(
      source,
      /import\s*\{[^}]*\bPhone\b[^}]*\}\s*from\s*"lucide-react"/,
    );
    assert.match(source, /<Phone className="size-5" aria-hidden="true" \/>/);
  });

  it("contiene el h2 «Contacto»", () => {
    assert.match(
      source,
      /<h2 className="font-semibold text-white">Contacto<\/h2>/,
    );
  });

  it("toma los datos de FOOTER_CONTACT", () => {
    assert.match(
      source,
      /import\s*\{[^}]*\bFOOTER_CONTACT\b[^}]*\}\s*from\s*"@\/common\/components\/layout\/footer-links"/,
    );
    assert.doesNotMatch(source, /673 821 148|\+34673821148|api\.whatsapp\.com/);
  });

  it("aparece después de «Horario» y antes de «Reserva ahora»", () => {
    assert.ok(scheduleStart > -1, "falta el bloque «Horario»");
    assert.ok(contactStart > -1, "falta el bloque «Contacto»");
    assert.ok(reserveStart > -1, "falta «Reserva ahora»");
    assert.ok(scheduleStart < contactStart);
    assert.ok(contactStart < reserveStart);
  });

  it("el enlace de WhatsApp abre en pestaña nueva y lo anuncia", () => {
    const whatsappStart = contactBlock.indexOf("WHATSAPP_CONTACT");
    assert.ok(whatsappStart > -1, "falta el enlace de WhatsApp");
    const whatsappLink = contactBlock.slice(whatsappStart);
    assert.match(whatsappLink, /target="_blank"/);
    assert.match(whatsappLink, /rel="noopener noreferrer"/);
    assert.match(
      whatsappLink,
      /<span className="sr-only">[\s\S]*?\(se abre en una pestaña nueva\)[\s\S]*?<\/span>/,
    );
  });
});

describe("FOOTER_CONTACT conserva los datos de contacto", () => {
  it("da el teléfono «673 821 148» con tel:+34673821148", () => {
    const phone = FOOTER_CONTACT.find(({ icon }) => icon === "phone");
    assert.equal(phone?.href, "tel:+34673821148");
    assert.equal(phone?.display, "673 821 148");
  });

  it("da la URL de WhatsApp", () => {
    const whatsapp = FOOTER_CONTACT.find(({ icon }) => icon === "whatsapp");
    assert.equal(
      whatsapp?.href,
      "https://api.whatsapp.com/send/?phone=34673821148",
    );
  });
});
