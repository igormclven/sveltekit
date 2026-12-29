import { isValidDateKey } from "../dates.js";
import {
  isTaskPriority,
  isTaskStatus,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from "./types.js";

export const TITLE_MAX_LENGTH = 120;
export const NOTES_MAX_LENGTH = 1000;

export interface TaskFieldErrors {
  title?: string;
  notes?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
}

export type TaskValidationResult =
  { valid: true; value: TaskInput } | { valid: false; errors: TaskFieldErrors };

export function validateTaskInput(input: {
  title: unknown;
  notes?: unknown;
  priority?: unknown;
  status?: unknown;
  dueDate?: unknown;
}): TaskValidationResult {
  const errors: TaskFieldErrors = {};
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";
  const priority = input.priority ?? "media";
  const status = input.status ?? "pendiente";
  const rawDueDate = typeof input.dueDate === "string" ? input.dueDate.trim() : "";

  if (!title) {
    errors.title = "Escribe un título para la tarea.";
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `El título no puede superar los ${TITLE_MAX_LENGTH} caracteres.`;
  }

  if (notes.length > NOTES_MAX_LENGTH) {
    errors.notes = `Las notas no pueden superar los ${NOTES_MAX_LENGTH} caracteres.`;
  }

  if (!isTaskPriority(priority)) {
    errors.priority = "Selecciona una prioridad válida.";
  }

  if (!isTaskStatus(status)) {
    errors.status = "Selecciona un estado válido.";
  }

  let dueDate: string | null = null;
  if (rawDueDate) {
    if (!isValidDateKey(rawDueDate)) {
      errors.dueDate = "La fecha no es válida. Usa el formato AAAA-MM-DD.";
    } else {
      dueDate = rawDueDate;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      title,
      notes,
      priority: priority as TaskPriority,
      status: status as TaskStatus,
      dueDate,
    },
  };
}
