const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Convierte una fecha local en clave YYYY-MM-DD sin pasar por UTC. */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Valida una clave YYYY-MM-DD y comprueba que la fecha existe en el calendario. */
export function isValidDateKey(value: string): boolean {
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/** Devuelve una fecha local a partir de una clave YYYY-MM-DD, o null si no es válida. */
export function parseDateKey(value: string): Date | null {
  if (!isValidDateKey(value)) return null;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addDaysKey(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return toDateKey(addDays(date, days));
}

/** Diferencia en días entre dos claves (b - a), segura frente a cambios de horario. */
export function differenceInDays(a: string, b: string): number {
  const dateA = parseDateKey(a);
  const dateB = parseDateKey(b);
  if (!dateA || !dateB) return 0;
  const utcA = Date.UTC(dateA.getFullYear(), dateA.getMonth(), dateA.getDate());
  const utcB = Date.UTC(dateB.getFullYear(), dateB.getMonth(), dateB.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

const longDateFormatter = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

export function formatDateKey(key: string, style: "short" | "long" = "short"): string {
  const date = parseDateKey(key);
  if (!date) return key;
  return style === "long" ? longDateFormatter.format(date) : shortDateFormatter.format(date);
}

export interface DueDateInfo {
  label: string;
  state: "none" | "overdue" | "today" | "soon" | "upcoming" | "completed";
}

export function describeDueDate(
  dueDate: string | null,
  options: { today?: string; completed?: boolean } = {},
): DueDateInfo {
  if (!dueDate || !isValidDateKey(dueDate)) return { label: "Sin fecha", state: "none" };
  if (options.completed) {
    return { label: `Completada · ${formatDateKey(dueDate)}`, state: "completed" };
  }
  const today = options.today ?? todayKey();
  const diff = differenceInDays(today, dueDate);
  if (diff === 0) return { label: "Hoy", state: "today" };
  if (diff === 1) return { label: "Mañana", state: "soon" };
  if (diff === -1) return { label: "Ayer", state: "overdue" };
  if (diff < 0) return { label: `Vencida hace ${Math.abs(diff)} días`, state: "overdue" };
  if (diff <= 7) return { label: `En ${diff} días`, state: "soon" };
  return { label: formatDateKey(dueDate), state: "upcoming" };
}

/** Lunes de la semana local que contiene la fecha. */
export function startOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const offset = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + offset);
  return copy;
}

/** Comprueba si un instante ISO cae dentro de la semana local (lunes a domingo). */
export function isWithinWeek(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const start = startOfWeek(reference);
  const end = addDays(start, 7);
  return date.getTime() >= start.getTime() && date.getTime() < end.getTime();
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 6) return "Buenas noches";
  if (hour < 12) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}
