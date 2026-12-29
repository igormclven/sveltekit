<script lang="ts">
  import Badge from "./Badge.svelte";
  import Icon from "./Icon.svelte";
  import { describeDueDate } from "#lib/dates.js";
  import { PRIORITY_LABELS, STATUS_LABELS, type Task } from "#lib/tasks/types.js";

  interface Props {
    task: Task;
    today: string;
    ontoggle: (id: string) => void;
    onedit: (task: Task) => void;
    ondelete: (task: Task) => void;
  }

  let { task, today, ontoggle, onedit, ondelete }: Props = $props();

  const completed = $derived(task.status === "completada");
  const due = $derived(describeDueDate(task.dueDate, { today, completed }));
  const priorityTone = $derived<"danger" | "warning" | "neutral">(
    task.priority === "alta" ? "danger" : task.priority === "media" ? "warning" : "neutral",
  );
  const statusTone = $derived<"success" | "accent" | "neutral">(
    task.status === "completada" ? "success" : task.status === "en-curso" ? "accent" : "neutral",
  );
  const priorityLabel = $derived(PRIORITY_LABELS[task.priority]);

  function dueTone(state: ReturnType<typeof describeDueDate>["state"]) {
    if (state === "overdue") return "danger" as const;
    if (state === "today") return "warning" as const;
    if (state === "soon") return "info" as const;
    return "neutral" as const;
  }
</script>

<article class={["task-card", completed && "task-card--completed"]}>
  <label class="task-check">
    <input
      type="checkbox"
      checked={completed}
      onchange={() => ontoggle(task.id)}
      aria-label={completed
        ? `Marcar como pendiente: ${task.title}`
        : `Marcar como completada: ${task.title}`}
    />
  </label>

  <div class="task-body">
    <div class="task-title-row">
      <h3 class="task-title">{task.title}</h3>
      <div class="task-badges">
        <Badge tone={statusTone}>{STATUS_LABELS[task.status]}</Badge>
        <Badge tone={priorityTone}>Prioridad {priorityLabel.toLowerCase()}</Badge>
      </div>
    </div>
    {#if task.notes}
      <p class="task-notes">{task.notes}</p>
    {/if}
    <div class="task-meta">
      <Badge tone={dueTone(due.state)}>
        <Icon name="calendar" size={13} />
        {due.label}
      </Badge>
    </div>
  </div>

  <div class="task-actions">
    <button
      type="button"
      class="btn btn--ghost btn--icon btn--sm"
      aria-label={`Editar tarea: ${task.title}`}
      title="Editar tarea"
      onclick={() => onedit(task)}
    >
      <Icon name="edit" size={17} />
    </button>
    <button
      type="button"
      class="btn btn--ghost btn--icon btn--sm task-delete"
      aria-label={`Eliminar tarea: ${task.title}`}
      title="Eliminar tarea"
      onclick={() => ondelete(task)}
    >
      <Icon name="trash" size={17} />
    </button>
  </div>
</article>

<style>
  .task-card {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: start;
    gap: 0.85rem;
    padding: 1rem 1rem 1rem 0.95rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .task-card:hover {
    border-color: var(--border-strong);
    box-shadow: var(--shadow-md);
  }

  .task-card--completed {
    background: var(--surface-muted);
    box-shadow: none;
  }

  .task-card--completed .task-title {
    color: var(--text-muted);
    text-decoration: line-through;
    text-decoration-thickness: 0.08em;
  }

  .task-card--completed .task-notes {
    color: var(--text-muted);
  }

  .task-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    cursor: pointer;
  }

  .task-check input {
    width: 1.25rem;
    height: 1.25rem;
    accent-color: var(--accent-strong);
    cursor: pointer;
  }

  .task-body {
    min-width: 0;
  }

  .task-title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.45rem 0.8rem;
  }

  .task-title {
    margin: 0;
    font-size: 1.02rem;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .task-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .task-notes {
    margin: 0.4rem 0 0;
    color: var(--text-muted);
    font-size: 0.9rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
    white-space: pre-line;
  }

  .task-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.65rem;
  }

  .task-meta :global(.badge) {
    gap: 0.3rem;
  }

  .task-actions {
    display: flex;
    align-items: center;
    gap: 0.15rem;
  }

  .task-delete:hover {
    color: var(--danger);
    background: var(--danger-soft);
  }

  @media (max-width: 520px) {
    .task-card {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .task-actions {
      grid-column: 2;
      justify-content: flex-end;
    }
  }
</style>
