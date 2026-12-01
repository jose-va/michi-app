import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { abbreviateDays } from "@/common/utils/home-content";

// /feature panel de /location: «Cómo llegar» sube al bloque Dirección,
// «Ver ubicación en Google Maps» desaparece y los botones primarios usan
// `.btn-michi-glow`. Prueba por código fuente (sin Testing Library).

const source = readFileSync(
  path.join(process.cwd(), "common/components/pages/location/LocationPage.tsx"),
  "utf8",
);
const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

const addressStart = source.indexOf(">Dirección</h2>");
const directionsStart = source.indexOf("Cómo llegar");
const scheduleStart = source.indexOf(">Horario</h2>");
const contactStart = source.indexOf(">Contacto</h2>");
const reserveStart = source.indexOf("Reserva ahora");

/** Desde el `<Button` que precede a `index` hasta su `</Button>`. */
function buttonAround(index: number): string {
  const start = source.lastIndexOf("<Button", index);
  const end = source.indexOf("</Button>", index);
  assert.ok(start > -1 && end > -1, "no se encuentra el <Button>");
  return source.slice(start, end);
}

describe("Orden del panel lateral de /location", () => {
  it("Dirección → Cómo llegar → Horario → Contacto → Reserva ahora", () => {
    for (const [name, index] of Object.entries({
      addressStart,
      directionsStart,
      scheduleStart,
      contactStart,
      reserveStart,
    })) {
      assert.ok(index > -1, `falta ${name}`);
    }
    assert.ok(addressStart < directionsStart);
    assert.ok(directionsStart < scheduleStart);
    assert.ok(scheduleStart < contactStart);
    assert.ok(contactStart < reserveStart);
  });

  it("ya no enlaza «Ver ubicación en Google Maps» ni usa getPlaceUrl", () => {
    assert.ok(!source.includes("Ver ubicación en Google Maps"));
    assert.ok(!source.includes("getPlaceUrl"));
    assert.ok(!source.includes("PLACE_URL"));
  });

  it("«Reserva ahora» queda sola al final, en el contenedor mt-auto", () => {
    const footer = source.slice(source.indexOf('className="mt-auto'));
    assert.ok(footer.includes("Reserva ahora"));
    assert.ok(!footer.includes("Cómo llegar"));
  });
});

describe("Botones primarios con .btn-michi-glow", () => {
  it("«Cómo llegar» usa la variante por defecto con bg-primary y glow", () => {
    const button = buttonAround(directionsStart);
    assert.ok(!button.includes('variant="outline"'));
    assert.match(button, /size="lg"/);
    assert.match(button, /bg-primary/);
    assert.match(button, /hover:bg-primary!/);
    assert.match(button, /btn-michi-glow/);
  });

  it("«Cómo llegar» conserva icono, pestaña nueva, rel y sr-only", () => {
    const button = buttonAround(directionsStart);
    assert.match(button, /href=\{DIRECTIONS_URL\}/);
    assert.match(button, /<Navigation[^>]*aria-hidden="true"/);
    assert.match(button, /target="_blank"/);
    assert.match(button, /rel="noopener noreferrer"/);
    assert.match(
      button,
      /<span className="sr-only">[\s\S]*?\(se abre en una pestaña nueva\)[\s\S]*?<\/span>/,
    );
  });

  it("«Reserva ahora» usa bg-primary y glow", () => {
    const button = buttonAround(reserveStart);
    assert.match(button, /bg-primary/);
    assert.match(button, /btn-michi-glow/);
    assert.match(button, /href="\/reservation"/);
  });

  it("globals.css define .btn-michi-glow con halo, foco y movimiento reducido", () => {
    const start = css.indexOf(".btn-michi-glow {");
    assert.ok(start > -1, "falta .btn-michi-glow");
    const rule = css.slice(start, css.indexOf("}", start));
    for (const token of [
      "shadow-lg",
      "shadow-primary/20",
      "hover:shadow-xl",
      "hover:shadow-primary/40",
      "hover:-translate-y-0.5",
      "hover:brightness-110",
      "active:translate-y-0",
      "motion-reduce:transition-none",
      "motion-reduce:hover:translate-y-0",
      "focus-visible:ring-primary",
      "focus-visible:ring-offset-stone-950",
    ]) {
      assert.ok(rule.includes(token), `falta ${token}`);
    }
  });

  it(".btn-michi-glow vive en la misma capa que .btn-michi-primary", () => {
    const glow = css.indexOf(".btn-michi-glow {");
    const primary = css.indexOf(".btn-michi-primary {");
    const layerBefore = (index: number) =>
      css.lastIndexOf("@layer utilities {", index);
    assert.ok(primary > -1 && glow > -1);
    assert.equal(layerBefore(glow), layerBefore(primary));
  });
});

describe("Abreviaturas del horario", () => {
  it("abrevia días sueltos y tramos con guion largo", () => {
    assert.equal(abbreviateDays("Lunes"), "Lun");
    assert.equal(abbreviateDays("Miércoles"), "Mié");
    assert.equal(abbreviateDays("Martes a Sábado"), "Mar – Sáb");
    assert.equal(abbreviateDays("Domingo"), "Dom");
  });
});
