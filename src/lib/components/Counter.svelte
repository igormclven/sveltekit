<script lang="ts">
  import { Spring } from "svelte/motion";
  import Icon from "./Icon.svelte";

  const MIN = -10;
  const MAX = 10;

  let value = $state(0);
  const displayed = Spring.of(() => value, { stiffness: 0.18, damping: 0.28 });
  const rounded = $derived(Math.round(displayed.current));

  function change(delta: number) {
    value = Math.min(MAX, Math.max(MIN, value + delta));
  }
</script>

<div class="counter-demo">
  <div class="counter" role="group" aria-label="Contador de ejemplo">
    <button
      type="button"
      class="btn btn--secondary btn--icon"
      aria-label="Restar uno"
      onclick={() => change(-1)}
      disabled={value <= MIN}
    >
      <span aria-hidden="true" class="counter-sign">−</span>
    </button>
    <output class="counter-value" aria-label="Valor actual del contador">{rounded}</output>
    <button
      type="button"
      class="btn btn--secondary btn--icon"
      aria-label="Sumar uno"
      onclick={() => change(1)}
      disabled={value >= MAX}
    >
      <span aria-hidden="true" class="counter-sign">+</span>
    </button>
  </div>
  <button type="button" class="btn btn--ghost btn--sm" onclick={() => (value = 0)}>
    <Icon name="reset" size={15} />
    Reiniciar
  </button>
  <p class="small muted">Valor exacto: {value} · rango {MIN} a {MAX}</p>
</div>

<style>
  .counter-demo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    text-align: center;
  }

  .counter {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
  }

  .counter-sign {
    font-size: 1.25rem;
    font-weight: 800;
    line-height: 1;
  }

  .counter-value {
    min-width: 4.5rem;
    padding: 0.45rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    color: var(--accent-ink);
    font-size: 2rem;
    font-weight: 850;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
</style>
