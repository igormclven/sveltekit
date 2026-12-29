<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import Badge from "#lib/components/Badge.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import ProgressBar from "#lib/components/ProgressBar.svelte";
  import QuickAddForm from "#lib/components/QuickAddForm.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import StatCard from "#lib/components/StatCard.svelte";
  import Toast from "#lib/components/Toast.svelte";
  import { describeDueDate, formatLongDate, getGreeting, todayKey } from "#lib/dates.js";
  import { SITE_DESCRIPTION, SITE_TITLE } from "#lib/site.js";
  import { getActiveTasks, getNextTask, getTaskStats } from "#lib/tasks/selectors.js";
  import { PRIORITY_LABELS, type TaskInput } from "#lib/tasks/types.js";
  import { taskStore } from "#lib/tasks/tasks-store.svelte.js";
  import type { PageProps } from "./$types.js";

  let { data }: PageProps = $props();

  const preferences = $derived(data.preferences);
  const ready = $derived(taskStore.ready);
  const tasks = $derived(taskStore.tasks);

  let mounted = $state(false);
  let now = $state(new Date());
  let toast = $state("");
  let toastTimer: ReturnType<typeof setTimeout> | undefined;

  const today = $derived(todayKey(now));
  const greeting = $derived(getGreeting(now));
  const displayName = $derived(preferences.name || "por aquí");
  const headingTitle = $derived(
    mounted
      ? `${greeting}, ${displayName}`
      : preferences.name
        ? `Hola, ${preferences.name}`
        : "Tu resumen",
  );
  const stats = $derived(getTaskStats(tasks, now));
  const nextTask = $derived(getNextTask(tasks));
  const upcoming = $derived(getActiveTasks(tasks).slice(0, 4));
  const goal = $derived(preferences.weeklyGoal);
  const weeklyProgress = $derived(
    goal > 0 ? Math.min(100, Math.round((stats.completedThisWeek / goal) * 100)) : 0,
  );
  const goalMet = $derived(stats.completedThisWeek >= goal);

  onMount(() => {
    mounted = true;
    now = new Date();
    const timer = setInterval(() => (now = new Date()), 60_000);
    return () => clearInterval(timer);
  });

  onDestroy(() => {
    if (toastTimer) clearTimeout(toastTimer);
  });

  function showToast(message: string) {
    toast = message;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ""), 4000);
  }

  function addQuickTask(input: TaskInput) {
    taskStore.add(input);
    showToast("Tarea añadida a tu lista.");
  }
</script>

<Seo title={SITE_TITLE} description={SITE_DESCRIPTION} />

<section class="hero">
  <div class="hero-copy">
    <p class="eyebrow">
      <Icon name="sparkles" size={16} />
      Plantilla SvelteKit 3 + Svelte 5
    </p>
    <h1>Organiza tu día con SvelteKit.</h1>
    <p class="lead">
      Un gestor de tareas listo para usar como base de tu próximo proyecto: estado local sin
      backend, preferencias con cookies, formularios progresivos y despliegue directo en Vercel.
    </p>
    <div class="cluster hero-actions">
      <a class="btn btn--primary" href="/tareas">
        Abrir mis tareas
        <Icon name="arrow-right" size={18} />
      </a>
      <a class="btn btn--secondary" href="/guia">
        <Icon name="book" size={18} />
        Leer la guía
      </a>
    </div>
    <div class="cluster stack-pills" aria-label="Tecnologías principales">
      <Badge tone="accent">SvelteKit 3.7</Badge>
      <Badge>Svelte 5 con runes</Badge>
      <Badge>TypeScript estricto</Badge>
      <Badge>Vercel</Badge>
    </div>
  </div>
  <div class="hero-art" aria-hidden="true">
    <div class="hero-orbit hero-orbit--one"></div>
    <div class="hero-orbit hero-orbit--two"></div>
    <div class="hero-card">
      <span class="hero-card-dot"></span>
      <div>
        <p class="hero-card-label">Foco de hoy</p>
        <p class="hero-card-title">{nextTask?.title ?? "Elige tu próxima tarea"}</p>
      </div>
    </div>
    <div class="hero-stamp">
      <span class="stamp-number">{ready ? stats.completionRate : "—"}%</span>
      <span class="stamp-label">completado</span>
    </div>
  </div>
</section>

<section class="dashboard" aria-labelledby="resumen-titulo">
  <div class="spread section-head">
    <div>
      <h2 id="resumen-titulo">{headingTitle}</h2>
      <p class="muted">
        {#if mounted}
          {formatLongDate(now)} · Tu objetivo semanal es de {goal}
          {goal === 1 ? "tarea" : "tareas"}.
        {:else}
          Un vistazo rápido a tu progreso.
        {/if}
      </p>
    </div>
    <a class="btn btn--ghost btn--sm" href="/tareas">
      Gestionar tareas
      <Icon name="arrow-right" size={16} />
    </a>
  </div>

  {#if !ready}
    <div class="loading-card card card--pad" role="status" aria-live="polite">
      <span class="loading-dot"></span>
      Cargando tus tareas guardadas en este navegador…
    </div>
  {:else}
    <div class="grid grid--4 stats-grid">
      <StatCard
        label="Por hacer"
        value={stats.pending + stats.inProgress}
        hint={`${stats.inProgress} en curso`}
        icon="tasks"
        tone="accent"
      />
      <StatCard
        label="Completadas"
        value={stats.completed}
        hint={`${stats.completedThisWeek} esta semana`}
        icon="check"
        tone="success"
      />
      <StatCard
        label="Para hoy"
        value={stats.dueToday}
        hint={stats.overdue > 0 ? `${stats.overdue} vencidas` : "Sin tareas vencidas"}
        icon="calendar"
        tone={stats.overdue > 0 ? "danger" : "warning"}
      />
      <StatCard
        label="Avance total"
        value={`${stats.completionRate}%`}
        hint={`${stats.total} ${stats.total === 1 ? "tarea" : "tareas"} en total`}
        icon="sparkles"
      />
    </div>

    <div class="dashboard-grid">
      <div class="card card--pad weekly-card">
        <div class="spread">
          <div>
            <h3>Objetivo semanal</h3>
            <p class="muted small">
              Has completado {stats.completedThisWeek} de {goal}
              {goal === 1 ? "tarea" : "tareas"} esta semana.
            </p>
          </div>
          <a class="btn btn--ghost btn--sm" href="/preferencias">Ajustar objetivo</a>
        </div>
        <ProgressBar
          value={weeklyProgress}
          label="Progreso semanal"
          tone={goalMet ? "success" : "accent"}
        />
        {#if goalMet}
          <p class="goal-message small">
            <Icon name="sparkles" size={15} />
            ¡Objetivo semanal conseguido!
          </p>
        {:else}
          <p class="small muted">
            Te {goal - stats.completedThisWeek === 1 ? "falta" : "faltan"}
            {goal - stats.completedThisWeek}
            {goal - stats.completedThisWeek === 1 ? "tarea" : "tareas"} para tu objetivo.
          </p>
        {/if}
      </div>

      <div class="card card--pad quick-add-card">
        <div class="spread">
          <div>
            <h3>Añadir tarea rápida</h3>
            <p class="muted small">Se guarda al instante en este navegador.</p>
          </div>
          <Icon name="plus" size={20} />
        </div>
        <QuickAddForm onadd={addQuickTask} />
      </div>
    </div>

    <div class="dashboard-grid dashboard-grid--wide">
      <div class="card card--pad">
        <div class="spread">
          <div>
            <h3>Próximas tareas</h3>
            <p class="muted small">Ordenadas por vencimiento y prioridad.</p>
          </div>
          <a class="btn btn--ghost btn--sm" href="/tareas">Ver todas</a>
        </div>
        {#if upcoming.length === 0}
          <EmptyState
            icon="sparkles"
            title="Todo despejado"
            description="No tienes tareas activas. Añade una arriba o crea una con todos sus detalles."
          />
        {:else}
          <ul class="upcoming-list">
            {#each upcoming as task (task.id)}
              <li class="upcoming-item">
                <input
                  type="checkbox"
                  class="upcoming-check"
                  aria-label={`Marcar como completada: ${task.title}`}
                  onchange={() => taskStore.toggleCompleted(task.id, now)}
                />
                <div class="upcoming-body">
                  <p class="upcoming-title">{task.title}</p>
                  <div class="cluster upcoming-meta">
                    <Badge
                      tone={task.priority === "alta"
                        ? "danger"
                        : task.priority === "media"
                          ? "warning"
                          : "neutral"}
                    >
                      {PRIORITY_LABELS[task.priority]}
                    </Badge>
                    <span class="small muted">
                      <Icon name="calendar" size={13} />
                      {describeDueDate(task.dueDate, { today }).label}
                    </span>
                  </div>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      <div class="card card--pad next-card">
        <p class="eyebrow">
          <Icon name="clock" size={15} />
          Siguiente paso
        </p>
        {#if nextTask}
          <h3>{nextTask.title}</h3>
          {#if nextTask.notes}
            <p class="muted small">{nextTask.notes}</p>
          {/if}
          <div class="cluster">
            <button
              type="button"
              class="btn btn--primary btn--sm"
              onclick={() => taskStore.toggleCompleted(nextTask.id, now)}
            >
              <Icon name="check" size={16} />
              Completar
            </button>
            <a class="btn btn--ghost btn--sm" href="/tareas">Editar en Tareas</a>
          </div>
        {:else}
          <h3>Sin tareas pendientes</h3>
          <p class="muted small">Añade una nueva tarea para empezar a avanzar.</p>
        {/if}
      </div>
    </div>
  {/if}
</section>

<Toast message={toast} ondismiss={() => (toast = "")} />

<style>
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
    align-items: center;
    gap: clamp(1.5rem, 5vw, 3.5rem);
    padding-block: clamp(1rem, 4vw, 2.5rem) clamp(2.5rem, 6vw, 4rem);
  }

  .hero-copy h1 {
    margin-bottom: 1rem;
  }

  .hero-actions {
    margin-top: 1.5rem;
  }

  .stack-pills {
    margin-top: 1.4rem;
    gap: 0.45rem;
  }

  .hero-art {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 310px;
    border: 1px solid var(--border);
    border-radius: 2rem;
    background:
      radial-gradient(circle at 30% 25%, rgb(255 62 0 / 20%), transparent 48%),
      linear-gradient(145deg, var(--surface), var(--surface-muted));
    overflow: hidden;
    box-shadow: var(--shadow-md);
  }

  .hero-orbit {
    position: absolute;
    border: 1px dashed color-mix(in srgb, var(--accent) 45%, transparent);
    border-radius: 50%;
  }

  .hero-orbit--one {
    width: 230px;
    height: 230px;
  }

  .hero-orbit--two {
    width: 340px;
    height: 340px;
    opacity: 0.55;
  }

  .hero-card {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: flex-start;
    gap: 0.7rem;
    width: min(78%, 290px);
    padding: 1rem 1.1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    box-shadow: var(--shadow-lg);
    transform: rotate(-2deg);
  }

  .hero-card-dot {
    width: 0.65rem;
    height: 0.65rem;
    margin-top: 0.35rem;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 4px var(--accent-soft);
    flex: none;
  }

  .hero-card-label {
    margin: 0 0 0.18rem;
    color: var(--text-muted);
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .hero-card-title {
    margin: 0;
    font-weight: 750;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .hero-stamp {
    position: absolute;
    right: 1rem;
    bottom: 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transform: rotate(3deg);
  }

  .stamp-number {
    color: var(--accent-ink);
    font-size: 1.2rem;
    font-weight: 850;
    line-height: 1.1;
  }

  .stamp-label {
    color: var(--text-muted);
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .section-head {
    margin-bottom: 1rem;
  }

  .section-head h2 {
    margin-bottom: 0.2rem;
    font-size: clamp(1.45rem, 3vw, 1.9rem);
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

  .dashboard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }

  .dashboard-grid--wide {
    grid-template-columns: minmax(0, 1.35fr) minmax(min(100%, 280px), 0.65fr);
  }

  .weekly-card,
  .quick-add-card,
  .next-card {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .weekly-card h3,
  .quick-add-card h3,
  .next-card h3 {
    margin-bottom: 0.15rem;
  }

  .goal-message {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    color: var(--success);
    font-weight: 700;
  }

  .upcoming-list {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .upcoming-item {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    padding: 0.7rem 0;
    border-top: 1px solid var(--border);
  }

  .upcoming-check {
    width: 1.15rem;
    height: 1.15rem;
    margin-top: 0.18rem;
    accent-color: var(--accent-strong);
    flex: none;
  }

  .upcoming-body {
    min-width: 0;
  }

  .upcoming-title {
    margin: 0 0 0.2rem;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .upcoming-meta {
    gap: 0.5rem;
  }

  .upcoming-meta .small {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  .next-card .eyebrow {
    margin-bottom: 0;
  }

  @media (max-width: 860px) {
    .hero {
      grid-template-columns: 1fr;
    }

    .hero-art {
      min-height: 230px;
      order: -1;
    }

    .dashboard-grid--wide {
      grid-template-columns: 1fr;
    }
  }
</style>
