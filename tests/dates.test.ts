import { describe, expect, it } from "vitest";
import {
  addDays,
  addDaysKey,
  describeDueDate,
  differenceInDays,
  formatDateKey,
  getGreeting,
  isWithinWeek,
  isValidDateKey,
  parseDateKey,
  startOfWeek,
  toDateKey,
  todayKey,
} from "../src/lib/dates.js";

describe("fechas locales", () => {
  it("convierte fechas a claves YYYY-MM-DD sin desfase UTC", () => {
    expect(toDateKey(new Date(2026, 11, 29, 23, 59))).toBe("2026-12-29");
    expect(toDateKey(new Date(2026, 0, 1, 0, 1))).toBe("2026-01-01");
    expect(todayKey(new Date(2026, 5, 7))).toBe("2026-06-07");
  });

  it("valida claves de fecha reales, incluidos años bisiestos", () => {
    expect(isValidDateKey("2024-02-29")).toBe(true);
    expect(isValidDateKey("2026-02-29")).toBe(false);
    expect(isValidDateKey("2026-13-01")).toBe(false);
    expect(isValidDateKey("2026-04-31")).toBe(false);
    expect(isValidDateKey("29-12-2026")).toBe(false);
    expect(isValidDateKey("")).toBe(false);
  });

  it("parsea claves válidas y devuelve null para inválidas", () => {
    const parsed = parseDateKey("2026-12-29");
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(11);
    expect(parsed?.getDate()).toBe(29);
    expect(parseDateKey("no-es-fecha")).toBeNull();
  });

  it("suma días respetando cambios de mes y año", () => {
    expect(addDaysKey("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDaysKey("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDaysKey("2024-02-28", 2)).toBe("2024-03-01");
    expect(toDateKey(addDays(new Date(2026, 0, 31), 1))).toBe("2026-02-01");
  });

  it("calcula diferencias en días entre claves", () => {
    expect(differenceInDays("2026-12-29", "2026-12-31")).toBe(2);
    expect(differenceInDays("2026-12-31", "2026-12-29")).toBe(-2);
    expect(differenceInDays("2026-01-01", "2026-01-01")).toBe(0);
  });

  it("formatea fechas en español", () => {
    const formatted = formatDateKey("2026-12-29", "long");
    expect(formatted).toContain("diciembre");
    expect(formatted).toContain("2026");
    expect(formatDateKey("invalida")).toBe("invalida");
  });

  it("describe etiquetas de vencimiento y su estado", () => {
    const today = "2026-12-29";
    expect(describeDueDate(null, { today })).toEqual({ label: "Sin fecha", state: "none" });
    expect(describeDueDate(today, { today })).toEqual({ label: "Hoy", state: "today" });
    expect(describeDueDate("2026-12-30", { today })).toEqual({ label: "Mañana", state: "soon" });
    expect(describeDueDate("2026-12-28", { today })).toEqual({
      label: "Ayer",
      state: "overdue",
    });
    expect(describeDueDate("2026-12-20", { today })).toEqual({
      label: "Vencida hace 9 días",
      state: "overdue",
    });
    expect(describeDueDate("2027-01-02", { today })).toEqual({
      label: "En 4 días",
      state: "soon",
    });
    expect(describeDueDate("2027-02-15", { today })).toMatchObject({ state: "upcoming" });
    expect(describeDueDate(today, { today, completed: true }).state).toBe("completed");
  });

  it("calcula la semana local de lunes a domingo", () => {
    const wednesday = new Date(2026, 11, 30, 12);
    expect(toDateKey(startOfWeek(wednesday))).toBe("2026-12-28");
    const sunday = new Date(2027, 0, 3, 12);
    expect(toDateKey(startOfWeek(sunday))).toBe("2026-12-28");
    expect(isWithinWeek(new Date(2026, 11, 28, 0, 0).toISOString(), wednesday)).toBe(true);
    expect(isWithinWeek(new Date(2027, 0, 4, 0, 0).toISOString(), wednesday)).toBe(false);
    expect(isWithinWeek("fecha-invalida", wednesday)).toBe(false);
  });

  it("devuelve saludos según la hora", () => {
    expect(getGreeting(new Date(2026, 0, 1, 3))).toBe("Buenas noches");
    expect(getGreeting(new Date(2026, 0, 1, 9))).toBe("Buenos días");
    expect(getGreeting(new Date(2026, 0, 1, 15))).toBe("Buenas tardes");
    expect(getGreeting(new Date(2026, 0, 1, 21))).toBe("Buenas noches");
  });
});
