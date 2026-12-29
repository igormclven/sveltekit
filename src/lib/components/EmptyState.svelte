<script lang="ts">
  import type { Snippet } from "svelte";
  import Icon from "./Icon.svelte";
  import type { IconName } from "#lib/icons/icon-types.js";

  interface Props {
    icon?: IconName;
    title: string;
    description: string;
    action?: Snippet;
  }

  let { icon = "tasks", title, description, action }: Props = $props();
</script>

<div class="empty-state">
  <span class="empty-icon" aria-hidden="true">
    <Icon name={icon} size={26} />
  </span>
  <h3>{title}</h3>
  <p class="muted">{description}</p>
  {#if action}
    <div class="empty-action">{@render action()}</div>
  {/if}
</div>

<style>
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 2.25rem 1.25rem;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-lg);
    background: var(--surface-muted);
    text-align: center;
  }

  .empty-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3rem;
    margin-bottom: 0.75rem;
    border-radius: 50%;
    background: var(--surface);
    color: var(--accent-ink);
    box-shadow: var(--shadow-sm);
  }

  .empty-state h3 {
    margin-bottom: 0.3rem;
  }

  .empty-state p {
    max-width: 42ch;
  }

  .empty-action {
    margin-top: 1rem;
  }
</style>
