<script lang="ts">
  import Icon from "./Icon.svelte";
  import type { IconName } from "#lib/icons/icon-types.js";

  interface Props {
    label: string;
    value: string | number;
    hint?: string;
    icon?: IconName;
    tone?: "neutral" | "accent" | "success" | "warning" | "danger";
  }

  let { label, value, hint, icon, tone = "neutral" }: Props = $props();
</script>

<article class={["stat-card", `stat-card--${tone}`]}>
  <div class="stat-head">
    <p class="stat-label">{label}</p>
    {#if icon}
      <span class="stat-icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
    {/if}
  </div>
  <p class="stat-value">{value}</p>
  {#if hint}
    <p class="stat-hint">{hint}</p>
  {/if}
</article>

<style>
  .stat-card {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 1.05rem 1.1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    min-width: 0;
  }

  .stat-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .stat-label {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .stat-icon {
    display: inline-flex;
    padding: 0.32rem;
    border-radius: 50%;
    background: var(--surface-muted);
    color: var(--text-muted);
  }

  .stat-card--accent .stat-icon {
    background: var(--accent-soft);
    color: var(--accent-ink);
  }

  .stat-card--success .stat-icon {
    background: var(--success-soft);
    color: var(--success);
  }

  .stat-card--warning .stat-icon {
    background: var(--warning-soft);
    color: var(--warning);
  }

  .stat-card--danger .stat-icon {
    background: var(--danger-soft);
    color: var(--danger);
  }

  .stat-value {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.1rem);
    font-weight: 850;
    line-height: 1.1;
    letter-spacing: -0.04em;
  }

  .stat-hint {
    margin: 0.15rem 0 0;
    color: var(--text-muted);
    font-size: 0.8rem;
  }
</style>
