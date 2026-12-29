<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import ConfirmDialog from "#lib/components/ConfirmDialog.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import StatCard from "#lib/components/StatCard.svelte";
  import TaskCard from "#lib/components/TaskCard.svelte";
  import TaskForm from "#lib/components/TaskForm.svelte";
  import Toast from "#lib/components/Toast.svelte";
  import { formatLongDate, todayKey } from "#lib/dates.js";
  import {
    getTaskStats,
    DEFAULT_FILTERS,
    filterTasks,
    type TaskFilters,
  } from "#lib/tasks/selectors.js";
  import type { Task, TaskInput } from "#lib/tasks/types.js";
  import { taskStore } from "#lib/tasks/tasks-store.svelte.js";

  type ConfirmState =
    { kind: "delete"; task: Task } | { kind: "restore" } | { kind: "clear" } | null;

  let now = $state(new Date());
  let editingTask = $state<Task | null>(null);
  let confirmState = $state<ConfirmState>(null);
  let toast = $state("");
  let toastTone = $state<"success" | "info" | "danger">("success");
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let filters = $state<TaskFilters>({ ...DEFAULT_FILTERS });

  const ready = $derived(taskStore.ready);
  const tasks = $derived(taskStore.tasks);
  const today = $derived(todayKey(now));
  const stats = $derived(getTaskStats(tasks, now));
  const filteredTasks = $derived(filterTasks(tasks, { ...filters }));
  const hasActiveFilters = $derived(
    filters.query.trim() !== "" ||
      filters.status !== "todas" ||
      filters.priority !== "todas" ||
      filters.sort !== "vencimiento",
  );
  const confirmOpen = $derived(confirmState !== null);
  const confirmTone = $derived(confirmState?.kind === "clear" ? "danger" : "default");
  const confirmTitle = $derived(
    confirmState?.kind === "delete"
      ? "Eliminar tarea"
      : confirmState?.kind === "restore"
        ? "Restablecer datos de ejemplo"
        : "Vaciar la lista de tareas",
  );
  const confirmDescription = $derived(
    confirmState?.kind === "delete"
      ? `Se eliminará «${confirmState.task.title}». Esta acción no se puede deshacer.`
      : confirmState?.kind === "restore"
        ? "Se reemplazarán tus tareas actuales por las cinco tareas de ejemplo. Esta acción no se puede deshacer."
        : "Se eliminarán todas tus tareas, incluidas las completadas. Esta acción no se puede deshacer.",
  );
  const confirmLabel = $derived(
    confirmState?.kind === "delete"
      ? "Eliminar tarea"
      : confirmState?.kind === "restore"
        ? "Restaurar ejemplos"
        : "Vaciar lista",
  );

  onMount(() => {
    now = new Date();
    const timer = setInterval(() => (now = new Date()), 60_000);
    return () => clearInterval(timer);
  });

  onDestroy(() => {
    if (toastTimer) clearTimeout(toastTimer);
  });

  function showToast(message: string, tone: "success" | "info" | "danger" = "success") {
    toast = message;
    toastTone = tone;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ""), 4000);
  }

  function clearFilters() {
    filters = { ...DEFAULT_FILTERS };
  }

  function saveTask(input: TaskInput) {
    if (editingTask) {
      const updated = taskStore.update(editingTask.id, input, now);
      if (updated) showToast("Tarea actualizada.");
      editingTask = null;
      return;
    }
    taskStore.add(input, now);
    filters = { ...DEFAULT_FILTERS };
    showToast("Tarea añadida.");
  }

  function startEdit(task: Task) {
    editingTask = task;
    if (typeof document !== "undefined") {
      document
        .getElementById("formulario-tarea")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("formulario-tarea")?.focus({ preventScroll: true });
    }
  }

  function requestDelete(task: Task) {
    confirmState = { kind: "delete", task };
  }

  function handleConfirm() {
    const state = confirmState;
    if (!state) return;
    if (state.kind === "delete") {
      taskStore.remove(state.task.id);
      if (editingTask?.id === state.task.id) editingTask = null;
      showToast("Tarea eliminada.", "info");
    } else if (state.kind === "restore") {
      taskStore.resetToSeed(now);
      editingTask = null;
      filters = { ...DEFAULT_FILTERS };
      showToast("Datos de ejemplo restaurados.");
    } else {
      taskStore.clearAll();
      editingTask = null;
      showToast("Lista de tareas vaciada.", "info");
    }
    confirmState = null;
  }
</script>

<Seo
  title="Tareas · SvelteKit"
  description="Gestiona tus tareas con prioridades, estados, vencimientos, filtros y persistencia local en esta plantilla de SvelteKit."
/>

<header class="page-header spread">
  <div>
    <p class="eyebrow">
      <Icon name="tasks" size={16} />
      Gestor de tareas
    </p>
    <h1>Tus tareas</h1>
    <p class="lead">
      Crea, filtra y completa tareas. Todo se guarda en tu navegador con <code>localStorage</code>,
      sin cuentas ni backend.
    </p>
  </div>
  <div class="today-chip card">
    <Icon name="calendar" size={18} />
    <span>
      <span class="small muted">Hoy</span>
      <strong>{formatLongDate(now)}</strong>
    </span>
  </div>
</header>

<div class="grid grid--4 stats-row">
  <StatCard label="Total" value={ready ? stats.total : "—"} hint="Tareas guardadas" icon="tasks" />
  <StatCard
    label="Activas"
    value={ready ? stats.pending + stats.inProgress : "—"}
    hint={`${ready ? stats.inProgress : 0} en curso`}
    icon="clock"
    tone="accent"
  />
  <StatCard
    label="Completadas"
    value={ready ? stats.completed : "—"}
    hint={ready ? `${stats.completionRate}% del total` : "Cargando…"}
    icon="check"
    tone="success"
  />
  <StatCard
    label="Vencidas"
    value={ready ? stats.overdue : "—"}
    hint={ready && stats.dueToday > 0 ? `${stats.dueToday} vencen hoy` : "Al día"}
    icon="alert"
    tone={ready && stats.overdue > 0 ? "danger" : "neutral"}
  />
</div>

<div class="tasks-layout">
  <aside class="tasks-sidebar stack">
    <section
      id="formulario-tarea"
      class="card card--pad form-card"
      aria-labelledby="form-titulo"
      tabindex="-1"
    >
      <div class="spread">
        <div>
          <h2 id="form-titulo" class="section-title">
            {editingTask ? "Editar tarea" : "Nueva tarea"}
          </h2>
          <p class="muted small">
            {editingTask
              ? "Cambia los campos y guarda los cambios."
              : "Añade título, prioridad, estado y fecha opcional."}
          </p>
        </div>
        {#if editingTask}
          <button
            type="button"
            class="btn btn--ghost btn--icon btn--sm"
            aria-label="Cancelar edición"
            title="Cancelar edición"
            onclick={() => (editingTask = null)}
          >
            <Icon name="close" size={17} />
          </button>
        {/if}
      </div>

      {#if editingTask}
        <p class="editing-note small">
          Editando: <strong>{editingTask.title}</strong>
        </p>
      {/if}

      {#key editingTask?.id ?? "new"}
        <TaskForm
          initial={editingTask}
          submitLabel={editingTask ? "Guardar cambios" : "Añadir tarea"}
          resetOnSubmit={!editingTask}
          onsubmit={saveTask}
          oncancel={editingTask ? () => (editingTask = null) : undefined}
        />
      {/key}
    </section>

    <section class="card card--pad demo-card" aria-labelledby="demo-titulo">
      <h2 id="demo-titulo" class="section-title">Datos de demostración</h2>
      <p class="muted small">
        Las tareas viven solo en este navegador. Puedes restaurar los ejemplos o vaciar la lista
        cuando quieras.
      </p>
      <div class="demo-actions">
        <button
          type="button"
          class="btn btn--secondary btn--sm"
          onclick={() => (confirmState = { kind: "restore" })}
        >
          <Icon name="reset" size={16} />
          Restaurar ejemplos
        </button>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          onclick={() => (confirmState = { kind: "clear" })}
        >
          <Icon name="trash" size={16} />
          Vaciar lista
        </button>
      </div>
    </section>
  </aside>

  <section class="tasks-main" aria-labelledby="lista-titulo">
    <div class="card card--pad filters-card">
      <div class="spread">
        <h2 id="lista-titulo" class="section-title">Lista de tareas</h2>
        {#if hasActiveFilters}
          <button type="button" class="btn btn--ghost btn--sm" onclick={clearFilters}>
            <Icon name="reset" size={15} />
            Limpiar filtros
          </button>
        {/if}
      </div>

      <div class="filters-grid">
        <div class="field filter-search">
          <label class="field__label" for="filtro-busqueda">Buscar</label>
          <div class="search-wrap">
            <Icon name="search" size={17} />
            <input
              id="filtro-busqueda"
              class="input"
              type="search"
              placeholder="Título o notas…"
              bind:value={filters.query}
            />
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="filtro-estado">Estado</label>
          <select id="filtro-estado" class="select" bind:value={filters.status}>
            <option value="todas">Todos</option>
            <option value="pendiente">Pendiente</option>
            <option value="en-curso">En curso</option>
            <option value="completada">Completada</option>
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="filtro-prioridad">Prioridad</label>
          <select id="filtro-prioridad" class="select" bind:value={filters.priority}>
            <option value="todas">Todas</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="filtro-orden">Ordenar por</label>
          <select id="filtro-orden" class="select" bind:value={filters.sort}>
            <option value="vencimiento">Vencimiento</option>
            <option value="prioridad">Prioridad</option>
            <option value="recientes">Más recientes</option>
          </select>
        </div>
      </div>

      <p class="small muted result-count" aria-live="polite">
        {#if ready}
          Mostrando {filteredTasks.length} de {tasks.length}
          {tasks.length === 1 ? "tarea" : "tareas"}
        {:else}
          Cargando tareas…
        {/if}
      </p>
    </div>

    {#if !ready}
      <div class="card card--pad loading-card" role="status" aria-live="polite">
        <span class="loading-dot"></span>
        Leyendo tus tareas desde <code>localStorage</code>…
      </div>
    {:else if tasks.length === 0}
      <EmptyState
        icon="tasks"
        title="Aún no hay tareas"
        description="Añade tu primera tarea con el formulario o restaura los datos de ejemplo para explorar la plantilla."
      >
        {#snippet action()}
          <button
            type="button"
            class="btn btn--primary btn--sm"
            onclick={() => taskStore.resetToSeed(now)}
          >
            <Icon name="sparkles" size={16} />
            Cargar tareas de ejemplo
          </button>
        {/snippet}
      </EmptyState>
    {:else if filteredTasks.length === 0}
      <EmptyState
        icon="search"
        title="Sin resultados"
        description="Ninguna tarea coincide con los filtros actuales. Prueba a cambiar la búsqueda o a limpiar los filtros."
      >
        {#snippet action()}
          <button type="button" class="btn btn--secondary btn--sm" onclick={clearFilters}>
            Limpiar filtros
          </button>
        {/snippet}
      </EmptyState>
    {:else}
      <div class="task-list">
        {#each filteredTasks as task (task.id)}
          <TaskCard
            {task}
            {today}
            ontoggle={(id: string) => taskStore.toggleCompleted(id, now)}
            onedit={startEdit}
            ondelete={requestDelete}
          />
        {/each}
      </div>
    {/if}
  </section>
</div>

<ConfirmDialog
  open={confirmOpen}
  title={confirmTitle}
  description={confirmDescription}
  {confirmLabel}
  tone={confirmTone}
  onconfirm={handleConfirm}
  oncancel={() => (confirmState = null)}
/>

<Toast message={toast} tone={toastTone} ondismiss={() => (toast = "")} />

<style>
  .page-header {
    align-items: flex-end;
    margin-bottom: 1.5rem;
  }

  .today-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.65rem 0.9rem;
    color: var(--accent-ink);
  }

  .today-chip span {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
  }

  .today-chip strong {
    color: var(--text);
    font-size: 0.88rem;
  }

  .stats-row {
    margin-bottom: 1.25rem;
  }

  .tasks-layout {
    display: grid;
    grid-template-columns: minmax(280px, 350px) minmax(0, 1fr);
    align-items: start;
    gap: 1.25rem;
  }

  .tasks-sidebar {
    position: sticky;
    top: calc(var(--header-height) + 1rem);
  }

  .form-card {
    scroll-margin-top: calc(var(--header-height) + 1rem);
  }

  .form-card:focus {
    outline: none;
  }

  .section-title {
    margin-bottom: 0.15rem;
    font-size: 1.2rem;
  }

  .form-card :global(.spread) {
    margin-bottom: 0.9rem;
  }

  .editing-note {
    margin: 0 0 0.85rem;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    color: var(--accent-ink);
    overflow-wrap: anywhere;
  }

  .demo-card {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .demo-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.2rem;
  }

  .tasks-main {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
  }

  .filters-card {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .filters-grid {
    display: grid;
    grid-template-columns: minmax(150px, 1.4fr) repeat(3, minmax(132px, 1fr));
    gap: 0.75rem;
  }

  .search-wrap {
    position: relative;
  }

  .search-wrap :global(svg) {
    position: absolute;
    top: 50%;
    left: 0.7rem;
    color: var(--text-muted);
    transform: translateY(-50%);
    pointer-events: none;
  }

  .search-wrap .input {
    padding-left: 2.2rem;
  }

  .result-count {
    margin: 0;
  }

  .loading-card {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--text-muted);
  }

  .loading-dot {
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 50%;
    background: var(--accent);
    animation: pulse 1.2s ease-in-out infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.3;
      transform: scale(0.8);
    }
  }

  .task-list {
    display: grid;
    gap: 0.7rem;
  }

  @media (max-width: 1080px) {
    .filters-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 900px) {
    .tasks-layout {
      grid-template-columns: 1fr;
    }

    .tasks-sidebar {
      position: static;
    }
  }

  @media (max-width: 560px) {
    .filters-grid {
      grid-template-columns: 1fr;
    }

    .today-chip {
      width: 100%;
    }
  }
</style>
