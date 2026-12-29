import { addDaysKey, isValidDateKey, todayKey } from "../dates.js";
import {
  isTaskPriority,
  isTaskStatus,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskState,
  type TaskStatus,
} from "./types.js";
import { NOTES_MAX_LENGTH, TITLE_MAX_LENGTH } from "./validation.js";

export const TASKS_STORAGE_KEY = "sveltekit:tasks:v1";
export const TASKS_STATE_VERSION = 1 as const;

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
}

function sanitizeTask(raw: unknown, seenIds: Set<string>): Task | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== "string" || !item.id.trim() || seenIds.has(item.id)) return null;
  if (typeof item.title !== "string") return null;
  const title = item.title.trim();
  if (!title || title.length > TITLE_MAX_LENGTH) return null;

  const notes = typeof item.notes === "string" ? item.notes.trim().slice(0, NOTES_MAX_LENGTH) : "";
  if (!isTaskPriority(item.priority) || !isTaskStatus(item.status)) return null;

  let dueDate: string | null = null;
  if (typeof item.dueDate === "string" && isValidDateKey(item.dueDate)) {
    dueDate = item.dueDate;
  } else if (item.dueDate !== null && item.dueDate !== undefined) {
    return null;
  }

  if (!isIsoDate(item.createdAt) || !isIsoDate(item.updatedAt)) return null;
  let completedAt: string | null = null;
  if (item.status === "completada") {
    completedAt = isIsoDate(item.completedAt) ? item.completedAt : item.updatedAt;
  } else if (item.completedAt !== null && item.completedAt !== undefined) {
    if (!isIsoDate(item.completedAt)) return null;
    completedAt = item.completedAt;
  }

  seenIds.add(item.id);
  return {
    id: item.id,
    title,
    notes,
    priority: item.priority,
    status: item.status,
    dueDate,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    completedAt,
  };
}

/** Parsea y sanea el JSON almacenado. Devuelve null si el estado no es recuperable. */
export function parseStoredState(raw: string | null): TaskState | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const state = parsed as Record<string, unknown>;
  if (state.version !== TASKS_STATE_VERSION || !Array.isArray(state.tasks)) return null;
  const seen = new Set<string>();
  const tasks: Task[] = [];
  for (const item of state.tasks) {
    const task = sanitizeTask(item, seen);
    if (task) tasks.push(task);
  }
  return { version: TASKS_STATE_VERSION, tasks };
}

export function serializeState(tasks: Task[]): string {
  const state: TaskState = { version: TASKS_STATE_VERSION, tasks };
  return JSON.stringify(state);
}

export interface SeedTask {
  title: string;
  notes: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueOffset: number | null;
  completedDaysAgo?: number;
}

const SEED_TASKS: SeedTask[] = [
  {
    title: "Preparar la demo de SvelteKit",
    notes: "Revisa la página de inicio, el panel y el flujo de creación de tareas.",
    priority: "alta",
    status: "en-curso",
    dueOffset: 0,
  },
  {
    title: "Desplegar la preview en Vercel",
    notes: "Comprueba rutas, canonical, sitemap y robots antes de pedir revisión.",
    priority: "media",
    status: "pendiente",
    dueOffset: 2,
  },
  {
    title: "Escribir las pruebas end-to-end",
    notes:
      "Cubre el CRUD de tareas, preferencias y el laboratorio experimental con Playwright y axe.",
    priority: "alta",
    status: "pendiente",
    dueOffset: 4,
  },
  {
    title: "Actualizar el README",
    notes: "Documenta el stack, los scripts, las variables de entorno y las decisiones técnicas.",
    priority: "baja",
    status: "pendiente",
    dueOffset: null,
  },
  {
    title: "Revisar la accesibilidad del catálogo",
    notes: "Teclado, foco visible, contraste y nombres accesibles en todos los controles.",
    priority: "media",
    status: "completada",
    dueOffset: -1,
    completedDaysAgo: 1,
  },
];

/** Genera las tareas de ejemplo con fechas relativas al día actual. */
export function createSeedTasks(now: Date = new Date()): Task[] {
  const today = todayKey(now);
  const createdBase = now.toISOString();
  return SEED_TASKS.map((seed, index) => {
    const created = new Date(now.getTime() - index * 60_000).toISOString();
    const completedAt =
      seed.completedDaysAgo !== undefined
        ? new Date(now.getTime() - seed.completedDaysAgo * 86_400_000).toISOString()
        : null;
    return {
      id: `seed-${index + 1}`,
      title: seed.title,
      notes: seed.notes,
      priority: seed.priority,
      status: seed.status,
      dueDate: seed.dueOffset === null ? null : addDaysKey(today, seed.dueOffset),
      createdAt: index === 0 ? createdBase : created,
      updatedAt: completedAt ?? created,
      completedAt,
    };
  });
}

export function createTaskId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const ALL_PRIORITIES = TASK_PRIORITIES;
export const ALL_STATUSES = TASK_STATUSES;
