import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  abbreviateDays,
  getScheduleByService,
  type ScheduleDay,
} from "@/common/utils/home-content";

describe("getScheduleByService con el horario confirmado", () => {
  const schedule = getScheduleByService();

  it("agrupa los desayunos de Lunes a Sábado en una sola fila", () => {
    assert.equal(schedule.breakfast.title, "Desayunos");
    assert.deepEqual(schedule.breakfast.rows, [
      { days: "Lunes a Sábado", shortDays: "Lun – Sáb", time: "desde las 08:00" },
    ]);
  });

  it("lista el sushi bar por día con Comida y Cena en orden, sin desayuno", () => {
    assert.equal(schedule.sushiBar.title, "Sushi bar");
    assert.deepEqual(schedule.sushiBar.rows, [
      {
        days: "Lunes",
        shortDays: "Lun",
        services: [{ label: "Cena", time: "20:00 – 23:00" }],
      },
      {
        days: "Martes a Sábado",
        shortDays: "Mar – Sáb",
        services: [
          { label: "Comida", time: "13:00 – 16:00" },
          { label: "Cena", time: "20:00 – 23:00" },
        ],
      },
    ]);
  });

  it("deja los días cerrados aparte", () => {
    assert.deepEqual(schedule.closed, [
      { days: "Domingo", shortDays: "Dom", status: "Cerrado" },
    ]);
  });
});

// Los casos de fusión comparan solo los campos de origen; las abreviaturas
// se prueban aparte.
function withoutShortDays<T extends { shortDays: string }>(
  rows: T[],
): Partial<T>[] {
  return rows.map((row) => {
    const copy: Partial<T> = { ...row };
    delete copy.shortDays;
    return copy;
  });
}

describe("abbreviateDays", () => {
  it("abrevia cada día de la semana", () => {
    assert.deepEqual(
      [
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
        "Domingo",
      ].map(abbreviateDays),
      ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    );
  });

  it("convierte los tramos «X a Y» en «X – Y»", () => {
    assert.equal(abbreviateDays("Martes a Sábado"), "Mar – Sáb");
    assert.equal(abbreviateDays("Lunes a Viernes"), "Lun – Vie");
  });

  it("deja intacto un texto que no es un día", () => {
    assert.equal(abbreviateDays("Festivos"), "Festivos");
  });

  it("abrevia los tramos fusionados de los datos inyectados", () => {
    const days: ScheduleDay[] = [
      { days: "Lunes", meals: { breakfast: "desde las 08:00" } },
      { days: "Martes a Viernes", meals: { breakfast: "desde las 08:00" } },
    ];
    assert.deepEqual(getScheduleByService(days).breakfast.rows, [
      { days: "Lunes a Viernes", shortDays: "Lun – Vie", time: "desde las 08:00" },
    ]);
  });
});

describe("getScheduleByService con datos inyectados", () => {
  it("no fusiona desayunos de días no consecutivos", () => {
    const days: ScheduleDay[] = [
      { days: "Lunes", meals: { breakfast: "desde las 08:00" } },
      { days: "Martes", status: "Cerrado" },
      { days: "Miércoles a Sábado", meals: { breakfast: "desde las 08:00" } },
    ];
    assert.deepEqual(withoutShortDays(getScheduleByService(days).breakfast.rows), [
      { days: "Lunes", time: "desde las 08:00" },
      { days: "Miércoles a Sábado", time: "desde las 08:00" },
    ]);
  });

  it("no fusiona desayunos con hora distinta", () => {
    const days: ScheduleDay[] = [
      { days: "Lunes", meals: { breakfast: "desde las 09:00" } },
      { days: "Martes a Viernes", meals: { breakfast: "desde las 08:00" } },
      { days: "Sábado", meals: { breakfast: "desde las 08:00" } },
    ];
    assert.deepEqual(withoutShortDays(getScheduleByService(days).breakfast.rows), [
      { days: "Lunes", time: "desde las 09:00" },
      { days: "Martes a Sábado", time: "desde las 08:00" },
    ]);
  });

  it("un día sin desayuno no entra en desayunos y corta la fusión", () => {
    const days: ScheduleDay[] = [
      { days: "Lunes", meals: { breakfast: "desde las 08:00" } },
      { days: "Martes", meals: { dinner: "20:00 – 23:00" } },
      { days: "Miércoles", meals: { breakfast: "desde las 08:00" } },
    ];
    const schedule = getScheduleByService(days);
    assert.deepEqual(withoutShortDays(schedule.breakfast.rows), [
      { days: "Lunes", time: "desde las 08:00" },
      { days: "Miércoles", time: "desde las 08:00" },
    ]);
    assert.deepEqual(withoutShortDays(schedule.sushiBar.rows), [
      { days: "Martes", services: [{ label: "Cena", time: "20:00 – 23:00" }] },
    ]);
  });

  it("un día solo con desayuno no entra en sushi bar", () => {
    const days: ScheduleDay[] = [
      { days: "Lunes", meals: { breakfast: "desde las 08:00" } },
      {
        days: "Martes",
        meals: { breakfast: "desde las 08:00", lunch: "13:00 – 16:00" },
      },
    ];
    assert.deepEqual(withoutShortDays(getScheduleByService(days).sushiBar.rows), [
      { days: "Martes", services: [{ label: "Comida", time: "13:00 – 16:00" }] },
    ]);
  });
});

describe("LocationPage pinta el horario agrupado por servicio", () => {
  const source = readFileSync(
    path.join(
      process.cwd(),
      "common/components/pages/location/LocationPage.tsx",
    ),
    "utf8",
  );

  it("no usa emojis", () => {
    assert.ok(!source.includes("☕"));
    assert.ok(!source.includes("🍣"));
  });

  it("usa getScheduleByService con subtítulos h3", () => {
    assert.ok(source.includes("getScheduleByService"));
    assert.ok(!source.includes("getDetailedScheduleRows"));
    assert.ok(source.includes("<h3"));
    assert.ok(source.includes("<dl"));
  });

  it("no muestra las etiquetas Comida/Cena ni pinta el campo label", () => {
    assert.ok(!source.includes("{label}"));
    assert.doesNotMatch(source, /\{\s*label\s*,/);
    assert.ok(!source.includes("Comida"));
    assert.ok(!source.includes("Cena"));
  });

  it("muestra los días abreviados con el nombre completo para lectores de pantalla", () => {
    assert.ok(source.includes("shortDays"));
    assert.match(source, /<span aria-hidden="true">\{shortDays\}<\/span>/);
    assert.match(source, /<span className="sr-only">\{days\}<\/span>/);
  });

  it("las horas van en aqua, tabulares y sin partir", () => {
    assert.match(
      source,
      /text-michi-aqua[^"]*font-medium[^"]*whitespace-nowrap[^"]*tabular-nums/,
    );
  });

  it("los títulos Desayunos y Sushi bar salen de la función", () => {
    const schedule = getScheduleByService();
    assert.equal(schedule.breakfast.title, "Desayunos");
    assert.equal(schedule.sushiBar.title, "Sushi bar");
    assert.ok(source.includes("breakfast.title"));
    assert.ok(source.includes("sushiBar.title"));
  });
});
