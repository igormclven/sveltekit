import { command, form, getRequestEvent, query } from "$app/server";
import * as v from "valibot";
import {
  elegirSiguiente,
  parseLabRevision,
  serializeLabRevision,
  type LabRecommendation,
  type LabRevision,
} from "#lib/lab.js";
import { PRIORITY_LABELS } from "#lib/tasks/types.js";

const LAB_COOKIE = "sveltekit_lab_revision";

const taskSummarySchema = v.object({
  id: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(160)),
  priority: v.picklist(["alta", "media", "baja"]),
  status: v.picklist(["pendiente", "en-curso", "completada"]),
  dueDate: v.nullable(v.string()),
});

const recommendationSchema = v.object({
  tasks: v.array(taskSummarySchema),
  today: v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/)),
});

export const recomendarSiguiente = query(
  recommendationSchema,
  ({ tasks, today }): LabRecommendation => elegirSiguiente(tasks, today),
);

export const obtenerRevision = query((): LabRevision | null => {
  const { cookies } = getRequestEvent();
  return parseLabRevision(cookies.get(LAB_COOKIE));
});

export const sellarRevision = command(
  v.object({
    tasks: v.array(taskSummarySchema),
    note: v.pipe(
      v.string(),
      v.minLength(3, "Escribe al menos 3 caracteres."),
      v.maxLength(80, "La nota no puede superar los 80 caracteres."),
    ),
  }),
  ({ tasks, note }): LabRevision => {
    const { cookies } = getRequestEvent();
    const previous = parseLabRevision(cookies.get(LAB_COOKIE));
    const revision: LabRevision = {
      version: 1,
      revisions: (previous?.revisions ?? 0) + 1,
      lastAt: new Date().toISOString(),
      lastCount: tasks.filter((task) => task.status !== "completada").length,
      note: note.trim(),
    };
    cookies.set(LAB_COOKIE, serializeLabRevision(revision), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
    });
    // Single-flight mutation: refresca la query en la misma respuesta del servidor.
    void obtenerRevision().refresh();
    return revision;
  },
);

const suggestionSchema = v.object({
  title: v.pipe(
    v.string(),
    v.minLength(3, "Escribe al menos 3 caracteres."),
    v.maxLength(80, "El título no puede superar los 80 caracteres."),
  ),
  category: v.picklist(["tarea", "mejora", "documentacion"]),
  details: v.optional(v.pipe(v.string(), v.maxLength(240, "Máximo 240 caracteres.")), ""),
});

export interface SuggestionResult {
  ok: true;
  message: string;
  receivedAt: string;
  priorityLabel: string;
}

export const registrarSugerencia = form(suggestionSchema, (data): SuggestionResult => {
  const categoryLabel =
    data.category === "tarea" ? "tarea" : data.category === "mejora" ? "mejora" : "documentación";
  const details = data.details.trim();
  return {
    ok: true,
    message: details
      ? `Sugerencia recibida (${categoryLabel}): «${data.title.trim()}». Detalles: ${details}`
      : `Sugerencia recibida (${categoryLabel}): «${data.title.trim()}».`,
    receivedAt: new Date().toISOString(),
    priorityLabel: PRIORITY_LABELS.media,
  };
});
