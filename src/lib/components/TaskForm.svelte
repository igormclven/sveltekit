<script lang="ts">
  import { tick, untrack } from "svelte";
  import Button from "./Button.svelte";
  import { formatDateKey, todayKey } from "#lib/dates.js";
  import type { Task, TaskInput, TaskPriority, TaskStatus } from "#lib/tasks/types.js";
  import {
    NOTES_MAX_LENGTH,
    TITLE_MAX_LENGTH,
    validateTaskInput,
    type TaskFieldErrors,
  } from "#lib/tasks/validation.js";

  interface Props {
    initial?: Task | null;
    submitLabel?: string;
    resetOnSubmit?: boolean;
    onsubmit: (input: TaskInput) => void;
    oncancel?: () => void;
  }

  let {
    initial = null,
    submitLabel = "Guardar tarea",
    resetOnSubmit = false,
    onsubmit,
    oncancel,
  }: Props = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const notesId = `${uid}-notes`;
  const priorityId = `${uid}-priority`;
  const statusId = `${uid}-status`;
  const dueDateId = `${uid}-due`;

  let title = $state(untrack(() => initial?.title ?? ""));
  let notes = $state(untrack(() => initial?.notes ?? ""));
  let priority = $state<TaskPriority>(untrack(() => initial?.priority ?? "media"));
  let status = $state<TaskStatus>(untrack(() => initial?.status ?? "pendiente"));
  let dueDate = $state(untrack(() => initial?.dueDate ?? ""));
  let errors = $state<TaskFieldErrors>({});

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const result = validateTaskInput({ title, notes, priority, status, dueDate });
    if (!result.valid) {
      errors = result.errors;
      await tick();
      if (result.errors.title) document.getElementById(titleId)?.focus();
      else if (result.errors.dueDate) document.getElementById(dueDateId)?.focus();
      else if (result.errors.notes) document.getElementById(notesId)?.focus();
      else if (result.errors.priority) document.getElementById(priorityId)?.focus();
      else if (result.errors.status) document.getElementById(statusId)?.focus();
      return;
    }
    errors = {};
    onsubmit(result.value);
    if (resetOnSubmit) {
      title = "";
      notes = "";
      priority = "media";
      status = "pendiente";
      dueDate = "";
    }
  }

  function clearError(field: keyof TaskFieldErrors) {
    if (!errors[field]) return;
    const next = { ...errors };
    delete next[field];
    errors = next;
  }
</script>

<form class="task-form" novalidate onsubmit={handleSubmit}>
  <div class="field">
    <label class="field__label" for={titleId}>Título</label>
    <input
      id={titleId}
      class="input"
      name="title"
      type="text"
      maxlength={TITLE_MAX_LENGTH}
      placeholder="Ej. Preparar la demo de SvelteKit"
      bind:value={title}
      aria-invalid={errors.title ? "true" : undefined}
      aria-describedby={errors.title ? `${titleId}-error` : undefined}
      oninput={() => clearError("title")}
    />
    {#if errors.title}
      <p class="field__error" id={`${titleId}-error`}>{errors.title}</p>
    {/if}
  </div>

  <div class="field">
    <label class="field__label" for={notesId}>
      Notas <span class="muted small">(opcional)</span>
    </label>
    <textarea
      id={notesId}
      class="textarea"
      name="notes"
      maxlength={NOTES_MAX_LENGTH}
      placeholder="Detalles, pasos o enlaces útiles"
      bind:value={notes}
      aria-invalid={errors.notes ? "true" : undefined}
      aria-describedby={errors.notes ? `${notesId}-error` : undefined}
      oninput={() => clearError("notes")}></textarea>
    {#if errors.notes}
      <p class="field__error" id={`${notesId}-error`}>{errors.notes}</p>
    {/if}
  </div>

  <div class="form-grid">
    <div class="field">
      <label class="field__label" for={priorityId}>Prioridad</label>
      <select
        id={priorityId}
        class="select"
        name="priority"
        bind:value={priority}
        aria-invalid={errors.priority ? "true" : undefined}
        onchange={() => clearError("priority")}
      >
        <option value="alta">Alta</option>
        <option value="media">Media</option>
        <option value="baja">Baja</option>
      </select>
      {#if errors.priority}
        <p class="field__error">{errors.priority}</p>
      {/if}
    </div>

    <div class="field">
      <label class="field__label" for={statusId}>Estado</label>
      <select
        id={statusId}
        class="select"
        name="status"
        bind:value={status}
        aria-invalid={errors.status ? "true" : undefined}
        onchange={() => clearError("status")}
      >
        <option value="pendiente">Pendiente</option>
        <option value="en-curso">En curso</option>
        <option value="completada">Completada</option>
      </select>
      {#if errors.status}
        <p class="field__error">{errors.status}</p>
      {/if}
    </div>

    <div class="field">
      <label class="field__label" for={dueDateId}>
        Vencimiento <span class="muted small">(opcional)</span>
      </label>
      <input
        id={dueDateId}
        class="input"
        name="dueDate"
        type="date"
        value={dueDate}
        min="2000-01-01"
        max="2100-12-31"
        oninput={(event) => {
          dueDate = event.currentTarget.value;
          clearError("dueDate");
        }}
        aria-invalid={errors.dueDate ? "true" : undefined}
        aria-describedby={errors.dueDate ? `${dueDateId}-error` : undefined}
      />
      {#if errors.dueDate}
        <p class="field__error" id={`${dueDateId}-error`}>{errors.dueDate}</p>
      {/if}
    </div>
  </div>

  {#if errors.title || errors.notes || errors.priority || errors.status || errors.dueDate}
    <p class="form-summary" role="alert">Revisa los campos marcados antes de continuar.</p>
  {/if}

  <div class="form-actions">
    <Button type="submit" icon="check">{submitLabel}</Button>
    {#if oncancel}
      <button type="button" class="btn btn--ghost" onclick={oncancel}>Cancelar</button>
    {/if}
    {#if !initial}
      <span class="small muted">La fecha de hoy es {formatDateKey(todayKey())}.</span>
    {/if}
  </div>
</form>

<style>
  .task-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
    gap: 0.9rem;
  }

  .form-summary {
    margin: 0;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    background: var(--danger-soft);
    color: var(--danger);
    font-size: 0.86rem;
    font-weight: 650;
  }

  .form-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }
</style>
