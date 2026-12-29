import { describe, expect, it } from "vitest";
import {
  elegirSiguiente,
  parseLabRevision,
  serializeLabRevision,
  toTaskSummary,
  type LabTaskSummary,
} from "../src/lib/lab.js";
import type { Task } from "../src/lib/tasks/types.js";

const summary = (overrides: Partial<LabTaskSummary> & { id: string }): LabTaskSummary => ({
  title: `Tarea ${overrides.id}`,
  priority: "media",
  status: "pendiente",
  dueDate: null,
  ...overrides,
});

describe("lógica del laboratorio experimental", () => {
  it("convierte una tarea completa en resumen remoto", () => {
    const task: Task = {
      id: "1",
      title: "Demo",
      notes: "No se envía",
      priority: "alta",
      status: "en-curso",
      dueDate: "2026-12-30",
      createdAt: "2026-12-29T10:00:00.000Z",
      updatedAt: "2026-12-29T10:00:00.000Z",
      completedAt: null,
    };
    expect(toTaskSummary(task)).toEqual({
      id: "1",
      title: "Demo",
      priority: "alta",
      status: "en-curso",
      dueDate: "2026-12-30",
    });
  });

  it("recomienda la tarea más urgente y explica el motivo", () => {
    const now = new Date(2026, 11, 29, 12);
    const result = elegirSiguiente(
      [
        summary({ id: "sin-fecha", priority: "alta" }),
        summary({ id: "manana", dueDate: "2026-12-30", priority: "baja" }),
        summary({ id: "hoy", dueDate: "2026-12-29", priority: "baja" }),
        summary({ id: "hecha", status: "completada", dueDate: "2026-12-20" }),
      ],
      "2026-12-29",
      now,
    );
    expect(result.task?.id).toBe("hoy");
    expect(result.reason).toMatch(/Prioridad baja/);
    expect(result.reason).toMatch(/vence hoy/);
    expect(result.generatedAt).toBe(now.toISOString());
  });

  it("desempata por prioridad cuando comparten fecha y maneja listas vacías", () => {
    const now = new Date(2026, 11, 29, 12);
    const result = elegirSiguiente(
      [
        summary({ id: "baja", dueDate: "2026-12-29", priority: "baja" }),
        summary({ id: "alta", dueDate: "2026-12-29", priority: "alta" }),
      ],
      "2026-12-29",
      now,
    );
    expect(result.task?.id).toBe("alta");

    const empty = elegirSiguiente([], "2026-12-29", now);
    expect(empty.task).toBeNull();
    expect(empty.reason).toMatch(/No hay tareas activas/);

    const overdue = elegirSiguiente(
      [summary({ id: "vencida", dueDate: "2026-12-20" })],
      "2026-12-29",
      now,
    );
    expect(overdue.reason).toMatch(/vencida/);
  });

  it("parsea y serializa la cookie de revisión con tolerancia a datos inválidos", () => {
    const revision = {
      version: 1 as const,
      revisions: 2,
      lastAt: "2026-12-29T10:00:00.000Z",
      lastCount: 3,
      note: "Revisión semanal",
    };
    expect(parseLabRevision(serializeLabRevision(revision))).toEqual(revision);
    expect(parseLabRevision(encodeURIComponent(serializeLabRevision(revision)))).toEqual(revision);
    expect(parseLabRevision(null)).toBeNull();
    expect(parseLabRevision("{no-json")).toBeNull();
    expect(parseLabRevision(JSON.stringify({ ...revision, version: 2 }))).toBeNull();
    expect(parseLabRevision(JSON.stringify({ ...revision, revisions: -1 }))).toBeNull();
    expect(parseLabRevision(JSON.stringify({ ...revision, lastAt: "mala" }))).toBeNull();
    expect(parseLabRevision(JSON.stringify({ ...revision, note: 12 }))).toBeNull();
  });
});
