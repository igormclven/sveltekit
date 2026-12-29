<script lang="ts">
  import type { Snippet } from "svelte";
  import Icon from "./Icon.svelte";

  interface Props {
    tone?: "info" | "success" | "warning" | "danger";
    title?: string;
    role?: "alert" | "status" | "note";
    children?: Snippet;
  }

  let { tone = "info", title, role, children }: Props = $props();

  const iconName = $derived(
    tone === "success" ? "check" : tone === "danger" || tone === "warning" ? "alert" : "info",
  );
</script>

<div class={["alert", `alert--${tone}`]} {role}>
  <span class="alert-icon" aria-hidden="true">
    <Icon name={iconName} size={18} />
  </span>
  <div class="alert-body">
    {#if title}
      <p class="alert-title">{title}</p>
    {/if}
    {#if children}
      <div class="alert-content">{@render children()}</div>
    {/if}
  </div>
</div>

<style>
  .alert {
    display: flex;
    gap: 0.7rem;
    padding: 0.85rem 1rem;
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    font-size: 0.92rem;
  }

  .alert--info {
    border-color: color-mix(in srgb, var(--info) 28%, transparent);
    background: var(--info-soft);
    color: var(--info);
  }

  .alert--success {
    border-color: color-mix(in srgb, var(--success) 28%, transparent);
    background: var(--success-soft);
    color: var(--success);
  }

  .alert--warning {
    border-color: color-mix(in srgb, var(--warning) 30%, transparent);
    background: var(--warning-soft);
    color: var(--warning);
  }

  .alert--danger {
    border-color: color-mix(in srgb, var(--danger) 30%, transparent);
    background: var(--danger-soft);
    color: var(--danger);
  }

  .alert-icon {
    margin-top: 0.1rem;
    flex: none;
  }

  .alert-title {
    margin: 0;
    font-weight: 750;
  }

  .alert-content {
    color: var(--text);
  }

  .alert-content :global(p) {
    margin: 0;
  }

  .alert-content :global(p + p) {
    margin-top: 0.35rem;
  }
</style>
