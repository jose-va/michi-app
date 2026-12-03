export const CAROUSEL_SLIDES = [
  { src: "/carousel/Ebi Assari.webp", name: "Ebi Assari" },
  { src: "/carousel/Combinado De Nigiri.webp", name: "Nigiri Flameado" },
  { src: "/carousel/Combinando Duo Mixto.webp", name: "Combinado Dúo Mixto" },
] as const;

export interface HomeSection {
  id: "motto" | "about" | "menu" | "reservations" | "location" | "delivery";
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  actionLabel?: string;
  actionHref?: string;
}

export const UBER_EATS_URL =
  "https://www.ubereats.com/store/michi-sushi-bar/C4prIh1gVIahmQgwtrvDTA/?analyticsUuid=1ad41473-1403-4d26-a8f3-5ae0165030bb&qrCodeScan=true&diningMode=DINE_IN" as const;

export const GLOVO_URL =
  "https://glovoapp.com/es/es/granada/stores/michi-cafe-sushi-bar-granada" as const;

export const HOME_SECTIONS: readonly HomeSection[] = [
  {
    id: "motto",
    title: " GRANADA",
    description:
      "Donde el arte del sushi se une al encanto de las tapas, creando una experiencia única que combina tradición japonesa con calidez granaína.",
  },
  {
    id: "about",
    title: "SOBRE NOSOTROS",
    description:
      "Fusionamos técnica nipona y alma atlántica en un espacio de libertad creativa, donde cada plato, es un lienzo.",
    image: "/portada.jpg",
    imageAlt: "Tabla de sushi variado con el cartel de Michi Café & Sushi Bar",
    actionLabel: "Conócenos",
    actionHref: "/about",
  },
  {
    id: "location",
    title: "Dónde estamos",
    description:
      "Visítenos en Calle Gutierre Tibón, Santiago Lozano, 8, local 2. Consulta cómo llegar y nuestros horarios de apertura.",
    actionLabel: "Cómo llegar",
    actionHref: "/location",
  },
  {
    id: "menu",
    title: "NUESTRA CARTA",
    description:
      "Entrantes, platos calientes, sushi, makis especiales y combinados. Todos los platos se preparan con ingredientes de calidad.",
    image: "/images/Ebi Pasión.webp",
    imageAlt: "Ebi Pasión",
    actionLabel: "Ver carta",
    actionHref: "/product",
  },
  {
    id: "reservations",
    title: "Reserva mesa",
    description:
      "Disfruta de una experiencia gastronómica japonesa auténtica y cercana. Reserva ya tu mesa online.",
    image: "/images/IMG_1231.webp",
    imageAlt: "Reserva tu mesa en Michi Sushi",
    actionLabel: "Reservar",
    actionHref: "/reservation",
  },
  {
    id: "delivery",
    title: "PIDE A DOMICILIO",
    description:
      "Tu sushi favorito en casa con Uber Eats o Glovo. Pide desde su aplicación.",
    image: "/images/Dish Composition [5_4-2304x2880-watermarked] d88.webp",
    imageAlt: "Sushi de Michi para pedir a domicilio",
    actionLabel: "Pedir en Uber Eats",
    actionHref: UBER_EATS_URL,
  },
] as const;

export const CONFIRMED_SCHEDULE = {
  monday: {
    days: "Lunes",
    meals: { breakfast: "desde las 08:00", dinner: "20:00 – 23:00" },
  },
  tuesdayToSaturday: {
    days: "Martes a Sábado",
    meals: {
      breakfast: "desde las 08:00",
      lunch: "13:00 – 16:00",
      dinner: "20:00 – 23:00",
    },
  },
  sunday: {
    days: "Domingo",
    status: "Cerrado",
  },
} as const;

const MEAL_LABELS = {
  breakfast: "Desayuno",
  lunch: "Comida",
  dinner: "Cena",
} as const;

type MealKey = keyof typeof MEAL_LABELS;

export interface DetailedScheduleRow {
  days: string;
  services: { label: string; time: string }[];
  status: string | undefined;
}

export interface CompactScheduleRow {
  days: string;
  hours: string;
}

export interface ScheduleDay {
  days: string;
  meals?: Partial<Record<MealKey, string>>;
  status?: string;
}

/** `days` es el nombre completo (lectores de pantalla); `shortDays`, el visible. */
export interface BreakfastScheduleRow {
  days: string;
  shortDays: string;
  time: string;
}

export interface SushiBarScheduleRow {
  days: string;
  shortDays: string;
  services: { label: string; time: string }[];
}

export interface ClosedScheduleRow {
  days: string;
  shortDays: string;
  status: string;
}

export interface ScheduleByService {
  breakfast: { title: string; rows: BreakfastScheduleRow[] };
  sushiBar: { title: string; rows: SushiBarScheduleRow[] };
  closed: ClosedScheduleRow[];
}

function scheduleDays(): ScheduleDay[] {
  return [
    CONFIRMED_SCHEDULE.monday,
    CONFIRMED_SCHEDULE.tuesdayToSaturday,
    CONFIRMED_SCHEDULE.sunday,
  ];
}

function mealEntries(day: ScheduleDay): { label: string; time: string }[] {
  const order: MealKey[] = ["breakfast", "lunch", "dinner"];
  return order.flatMap((key) => {
    const time = day.meals?.[key];
    return time ? [{ label: MEAL_LABELS[key], time }] : [];
  });
}

/** Una línea por servicio (Desayuno/Comida/Cena): ubicación y reserva. */
export function getDetailedScheduleRows(): DetailedScheduleRow[] {
  return scheduleDays().map((day) => ({
    days: day.days,
    services: mealEntries(day),
    status: day.status,
  }));
}

const WEEK_DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

const DAY_ABBREVIATIONS: Record<string, string> = {
  Lunes: "Lun",
  Martes: "Mar",
  Miércoles: "Mié",
  Jueves: "Jue",
  Viernes: "Vie",
  Sábado: "Sáb",
  Domingo: "Dom",
};

/** «Martes a Sábado» → «Mar – Sáb»; «Lunes» → «Lun»; otro texto, intacto. */
export function abbreviateDays(days: string): string {
  return days
    .split(" a ")
    .map((part) => DAY_ABBREVIATIONS[part.trim()] ?? part.trim())
    .join(" – ");
}

/** «Martes a Sábado» → { start: "Martes", end: "Sábado" }; «Lunes» → ambos «Lunes». */
function dayRange(days: string): { start: string; end: string } {
  const [start, end = start] = days.split(" a ").map((part) => part.trim());
  return { start, end };
}

function isNextDay(previousEnd: string, nextStart: string): boolean {
  const index = WEEK_DAYS.indexOf(previousEnd as (typeof WEEK_DAYS)[number]);
  return index >= 0 && WEEK_DAYS[index + 1] === nextStart;
}

/**
 * Horario agrupado por servicio (/location): desayunos fusionando días
 * consecutivos con la misma hora, sushi bar (Comida/Cena) por día y días
 * cerrados aparte; cada fila lleva además los días abreviados. `days` es inyectable para las pruebas.
 */
export function getScheduleByService(
  days: ScheduleDay[] = scheduleDays(),
): ScheduleByService {
  const breakfastRows: { start: string; end: string; time: string }[] = [];
  const sushiBarRows: SushiBarScheduleRow[] = [];
  const closed: ClosedScheduleRow[] = [];

  for (const day of days) {
    if (day.status) {
      closed.push({
        days: day.days,
        shortDays: abbreviateDays(day.days),
        status: day.status,
      });
      continue;
    }

    const breakfast = day.meals?.breakfast;
    if (breakfast) {
      const { start, end } = dayRange(day.days);
      const last = breakfastRows.at(-1);
      if (last && last.time === breakfast && isNextDay(last.end, start)) {
        last.end = end;
      } else {
        breakfastRows.push({ start, end, time: breakfast });
      }
    }

    const services = mealEntries(day).filter(
      ({ label }) => label !== MEAL_LABELS.breakfast,
    );
    if (services.length > 0) {
      sushiBarRows.push({
        days: day.days,
        shortDays: abbreviateDays(day.days),
        services,
      });
    }
  }

  return {
    breakfast: {
      title: "Desayunos",
      rows: breakfastRows.map(({ start, end, time }) => {
        const days = start === end ? start : `${start} a ${end}`;
        return { days, shortDays: abbreviateDays(days), time };
      }),
    },
    sushiBar: { title: "Sushi bar", rows: sushiBarRows },
    closed,
  };
}

function compactHours(day: ScheduleDay): string {
  const { breakfast, lunch, dinner } = day.meals ?? {};
  const start = breakfast?.match(/\d{2}:\d{2}/)?.[0];
  const lunchEnd = lunch?.split("–")[1];
  const first =
    start && lunchEnd ? `${start}–${lunchEnd}` : (lunch ?? breakfast);
  return [first, dinner].filter(Boolean).join(" y ");
}

/** Una sola línea por día, con desayuno y comida fusionados: pie de página. */
export function getCompactScheduleRows(): CompactScheduleRow[] {
  return scheduleDays().map((day) => ({
    days: day.days,
    hours: day.status ?? compactHours(day),
  }));
}
