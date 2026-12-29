import { describe, expect, it } from "vitest";
import {
  createSeedTasks,
  createTaskId,
  parseStoredState,
  serializeState,
  TASKS_STORAGE_KEY,
} from "../src/lib/tasks/storage.js";
import type { Task } from "../src/lib/tasks/types.js";

const baseTask: Task = {
  id: "t1",
  title: "Tarea válida",
  notes: "Notas",
  priority: "alta",
  status: "pendiente",
  dueDate: "2026-12-31",
  createdAt: "2026-12-29T10:00:00.000Z",
  updatedAt: "2026-12-29T10:00:00.000Z",
  completedAt: null,
};

describe("almacenamiento de tareas", () => {
  it("exporta la clave versionada esperada", () => {
    expect(TASKS_STORAGE_KEY).toBe("sveltekit:tasks:v1");
  });

  it("serializa y recupera el estado sin pérdidas", () => {
    const raw = serializeState([baseTask]);
    const parsed = parseStoredState(raw);
    expect(parsed).toEqual({ version: 1, tasks: [baseTask] });
  });

  it("devuelve null para JSON corrupto, versiones desconocidas o formas incorrectas", () => {
    expect(parseStoredState(null)).toBeNull();
    expect(parseStoredState("")).toBeNull();
    expect(parseStoredState("{no-json")).toBeNull();
    expect(parseStoredState(JSON.stringify({ version: 2, tasks: [] }))).toBeNull();
    expect(parseStoredState(JSON.stringify({ version: 1, tasks: "no" }))).toBeNull();
    expect(parseStoredState(JSON.stringify([baseTask]))).toBeNull();
  });

  it("descarta tareas inválidas, duplicadas y campos fuera de rango", () => {
    const raw = JSON.stringify({
      version: 1,
      tasks: [
        baseTask,
        { ...baseTask, id: "t1", title: "Duplicada" },
        { ...baseTask, id: "t2", title: "   " },
        { ...baseTask, id: "t3", priority: "extrema" },
        { ...baseTask, id: "t4", dueDate: "2026-02-30" },
        { ...baseTask, id: "t5", title: "x".repeat(121) },
        { ...baseTask, id: "t6", status: "completada", completedAt: undefined },
        { ...baseTask, id: "t7", notes: "n".repeat(1200) },
      ],
    });
    const parsed = parseStoredState(raw);
    expect(parsed?.tasks.map((task) => task.id)).toEqual(["t1", "t6", "t7"]);
    expect(parsed?.tasks[1].completedAt).toBe(baseTask.updatedAt);
    expect(parsed?.tasks[2].notes).toHaveLength(1000);
  });

  it("genera tareas de ejemplo con fechas relativas deterministas", () => {
    const now = new Date(2026, 11, 29, 12, 0, 0);
    const seeds = createSeedTasks(now);
    expect(seeds).toHaveLength(5);
    expect(seeds[0].dueDate).toBe("2026-12-29");
    expect(seeds[1].dueDate).toBe("2026-12-31");
    expect(seeds[3].dueDate).toBeNull();
    expect(seeds[4].status).toBe("completada");
    expect(seeds[4].completedAt).toBeTruthy();
    expect(new Set(seeds.map((task) => task.id)).size).toBe(5);
  });

  it("genera identificadores únicos", () => {
    const ids = new Set(Array.from({ length: 20 }, () => createTaskId()));
    expect(ids.size).toBe(20);
  });
});
