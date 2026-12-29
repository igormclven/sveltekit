import { describe, expect, it } from "vitest";
import { validateTaskInput } from "../src/lib/tasks/validation.js";

describe("validación de tareas", () => {
  it("acepta una entrada válida y normaliza espacios", () => {
    const result = validateTaskInput({
      title: "  Preparar demo  ",
      notes: "  Notas  ",
      priority: "alta",
      status: "en-curso",
      dueDate: "2026-12-31",
    });
    expect(result).toEqual({
      valid: true,
      value: {
        title: "Preparar demo",
        notes: "Notas",
        priority: "alta",
        status: "en-curso",
        dueDate: "2026-12-31",
      },
    });
  });

  it("usa valores por defecto y fecha nula si faltan campos opcionales", () => {
    const result = validateTaskInput({ title: "Llamar al gestor" });
    expect(result).toEqual({
      valid: true,
      value: {
        title: "Llamar al gestor",
        notes: "",
        priority: "media",
        status: "pendiente",
        dueDate: null,
      },
    });
  });

  it("rechaza títulos vacíos o demasiado largos", () => {
    const empty = validateTaskInput({ title: "   " });
    expect(empty.valid).toBe(false);
    if (!empty.valid) expect(empty.errors.title).toMatch(/título/i);

    const long = validateTaskInput({ title: "a".repeat(121) });
    expect(long.valid).toBe(false);
    if (!long.valid) expect(long.errors.title).toMatch(/120/);
  });

  it("rechaza notas, prioridades, estados y fechas inválidas", () => {
    const result = validateTaskInput({
      title: "Tarea",
      notes: "n".repeat(1001),
      priority: "urgente",
      status: "archivada",
      dueDate: "2026-02-30",
    });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.notes).toMatch(/1000/);
      expect(result.errors.priority).toBeDefined();
      expect(result.errors.status).toBeDefined();
      expect(result.errors.dueDate).toMatch(/fecha/i);
    }
  });
});
