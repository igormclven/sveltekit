import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTERS,
  filterTasks,
  getActiveTasks,
  getNextTask,
  getTaskStats,
  groupTasksByStatus,
  matchesQuery,
} from "../src/lib/tasks/selectors.js";
import type { Task } from "../src/lib/tasks/types.js";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: `Tarea ${overrides.id}`,
    notes: "",
    priority: "media",
    status: "pendiente",
    dueDate: null,
    createdAt: "2026-12-29T10:00:00.000Z",
    updatedAt: "2026-12-29T10:00:00.000Z",
    completedAt: null,
    ...overrides,
  };
}

const tasks: Task[] = [
  makeTask({
    id: "a",
    title: "Revisar accesibilidad",
    notes: "Contraste y teclado",
    priority: "alta",
    status: "en-curso",
    dueDate: "2026-12-30",
    createdAt: "2026-12-28T10:00:00.000Z",
  }),
  makeTask({
    id: "b",
    title: "Escribir documentación",
    priority: "baja",
    dueDate: "2026-12-29",
    createdAt: "2026-12-27T10:00:00.000Z",
  }),
  makeTask({
    id: "c",
    title: "Preparar café",
    priority: "media",
    status: "completada",
    dueDate: "2026-12-20",
    createdAt: "2026-12-26T10:00:00.000Z",
    completedAt: "2026-12-29T09:00:00.000Z",
  }),
  makeTask({
    id: "d",
    title: "Llamar al equipo",
    priority: "alta",
    status: "en-curso",
    dueDate: null,
    createdAt: "2026-12-29T11:00:00.000Z",
  }),
];

describe("selectores de tareas", () => {
  it("busca sin distinguir mayúsculas ni acentos en título y notas", () => {
    expect(matchesQuery(tasks[0], "ACCESIBILIDAD")).toBe(true);
    expect(matchesQuery(tasks[0], "teclado")).toBe(true);
    expect(matchesQuery(tasks[0], "documentacion")).toBe(false);
    expect(matchesQuery(tasks[1], "documentacion")).toBe(true);
    expect(matchesQuery(tasks[1], "  ")).toBe(true);
  });

  it("filtra por estado, prioridad y búsqueda", () => {
    expect(filterTasks(tasks, { ...DEFAULT_FILTERS, status: "en-curso" }).map((t) => t.id)).toEqual(
      ["a", "d"],
    );
    expect(filterTasks(tasks, { ...DEFAULT_FILTERS, priority: "baja" }).map((t) => t.id)).toEqual([
      "b",
    ]);
    expect(filterTasks(tasks, { ...DEFAULT_FILTERS, query: "café" }).map((t) => t.id)).toEqual([
      "c",
    ]);
  });

  it("ordena por vencimiento dejando las completadas al final", () => {
    const result = filterTasks(tasks, { ...DEFAULT_FILTERS, sort: "vencimiento" });
    expect(result.map((task) => task.id)).toEqual(["b", "a", "d", "c"]);
  });

  it("ordena por prioridad y por más recientes", () => {
    const byPriority = filterTasks(tasks, { ...DEFAULT_FILTERS, sort: "prioridad" });
    expect(byPriority.map((task) => task.id)).toEqual(["a", "d", "b", "c"]);
    const recent = filterTasks(tasks, { ...DEFAULT_FILTERS, sort: "recientes" });
    expect(recent.map((task) => task.id)).toEqual(["d", "a", "b", "c"]);
  });

  it("calcula estadísticas, racha semanal y porcentajes", () => {
    const now = new Date(2026, 11, 29, 12);
    const stats = getTaskStats(tasks, now);
    expect(stats).toEqual({
      total: 4,
      pending: 1,
      inProgress: 2,
      completed: 1,
      overdue: 0,
      dueToday: 1,
      completionRate: 25,
      completedThisWeek: 1,
    });
    const overdueStats = getTaskStats([makeTask({ id: "x", dueDate: "2026-12-20" })], now);
    expect(overdueStats.overdue).toBe(1);
    expect(getTaskStats([], now).completionRate).toBe(0);
  });

  it("elige la siguiente tarea y las tareas activas", () => {
    expect(getNextTask(tasks)?.id).toBe("b");
    expect(getNextTask([tasks[2]])).toBeNull();
    expect(getActiveTasks(tasks).map((task) => task.id)).toEqual(["b", "a", "d"]);
  });

  it("agrupa las tareas por estado", () => {
    const groups = groupTasksByStatus(tasks);
    expect(groups.pendiente.map((task) => task.id)).toEqual(["b"]);
    expect(groups["en-curso"].map((task) => task.id)).toEqual(["a", "d"]);
    expect(groups.completada.map((task) => task.id)).toEqual(["c"]);
  });
});
