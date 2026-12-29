import { describeDueDate } from "./dates.js";
import type { Task, TaskPriority, TaskStatus } from "./tasks/types.js";

export interface LabTaskSummary {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
}

export interface LabRecommendation {
  task: LabTaskSummary | null;
  reason: string;
  generatedAt: string;
}

export interface LabRevision {
  version: 1;
  revisions: number;
  lastAt: string;
  lastCount: number;
  note: string;
}

const PRIORITY_ORDER: Record<TaskPriority, number> = { alta: 0, media: 1, baja: 2 };

export function toTaskSummary(task: Task): LabTaskSummary {
  return {
    id: task.id,
    title: task.title,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
  };
}

export function elegirSiguiente(
  tasks: LabTaskSummary[],
  today: string,
  now: Date = new Date(),
): LabRecommendation {
  const active = tasks.filter((task) => task.status !== "completada");
  if (active.length === 0) {
    return {
      task: null,
      reason:
        "No hay tareas activas: añade una o completa las pendientes para recibir una recomendación.",
      generatedAt: now.toISOString(),
    };
  }

  const sorted = [...active].sort((a, b) => {
    if (a.dueDate && b.dueDate) {
      const byDate = a.dueDate.localeCompare(b.dueDate);
      if (byDate !== 0) return byDate;
    } else if (a.dueDate) {
      return -1;
    } else if (b.dueDate) {
      return 1;
    }
    const byPriority = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (byPriority !== 0) return byPriority;
    return a.id.localeCompare(b.id);
  });

  const task = sorted[0];
  const due = describeDueDate(task.dueDate, { today });
  const priorityLabel =
    task.priority === "alta" ? "alta" : task.priority === "media" ? "media" : "baja";
  const reasonParts = [`Prioridad ${priorityLabel}`];
  if (due.state === "overdue") reasonParts.push("y está vencida");
  else if (due.state === "today") reasonParts.push("y vence hoy");
  else if (due.state === "soon") reasonParts.push(`y vence ${due.label.toLowerCase()}`);
  else if (due.state === "upcoming") reasonParts.push(`y vence el ${due.label}`);
  else reasonParts.push("y no tiene fecha límite");

  return {
    task,
    reason: `${reasonParts.join(" ")}. Es la tarea con mayor urgencia ahora mismo.`,
    generatedAt: now.toISOString(),
  };
}

export function parseLabRevision(raw: string | null | undefined): LabRevision | null {
  if (!raw) return null;
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    // El valor ya venía decodificado.
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const item = parsed as Record<string, unknown>;
  if (
    item.version !== 1 ||
    typeof item.revisions !== "number" ||
    !Number.isInteger(item.revisions) ||
    item.revisions < 0 ||
    typeof item.lastAt !== "string" ||
    Number.isNaN(new Date(item.lastAt).getTime()) ||
    typeof item.lastCount !== "number" ||
    typeof item.note !== "string"
  ) {
    return null;
  }
  return {
    version: 1,
    revisions: item.revisions,
    lastAt: item.lastAt,
    lastCount: item.lastCount,
    note: item.note,
  };
}

export function serializeLabRevision(revision: LabRevision): string {
  return JSON.stringify(revision);
}
