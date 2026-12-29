<script lang="ts">
  import Badge from "#lib/components/Badge.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import type { LabTaskSummary } from "#lib/lab.js";
  import { PRIORITY_LABELS } from "#lib/tasks/types.js";
  import { recomendarSiguiente } from "./datos.remote.js";

  interface Props {
    tasks: LabTaskSummary[];
    today: string;
  }

  let { tasks, today }: Props = $props();
  const recommendation = $derived(await recomendarSiguiente({ tasks, today }));
</script>

<div class="recommendation">
  {#if recommendation.task}
    <p class="eyebrow">
      <Icon name="sparkles" size={15} />
      Recomendación del servidor
    </p>
    <h3>{recommendation.task.title}</h3>
    <div class="cluster">
      <Badge tone="accent">Prioridad {PRIORITY_LABELS[recommendation.task.priority]}</Badge>
      <Badge>{recommendation.task.status === "en-curso" ? "En curso" : "Pendiente"}</Badge>
    </div>
    <p class="muted small">{recommendation.reason}</p>
    <p class="tiny muted">
      Calculado con <code>query</code> remoto y <code>await</code> en el componente ·{" "}
      {new Date(recommendation.generatedAt).toLocaleTimeString("es-ES")}
    </p>
  {:else}
    <p class="eyebrow">
      <Icon name="sparkles" size={15} />
      Recomendación del servidor
    </p>
    <h3>Sin tareas activas</h3>
    <p class="muted small">{recommendation.reason}</p>
  {/if}
</div>

<style>
  .recommendation {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .recommendation h3 {
    margin: 0;
    font-size: 1.25rem;
  }

  .recommendation .eyebrow {
    margin-bottom: 0;
  }

  .tiny {
    margin: 0;
    font-size: 0.76rem;
  }
</style>
