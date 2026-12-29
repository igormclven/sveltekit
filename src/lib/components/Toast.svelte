<script lang="ts">
  import Icon from "./Icon.svelte";

  interface Props {
    message: string;
    tone?: "success" | "info" | "danger";
    ondismiss: () => void;
  }

  let { message, tone = "success", ondismiss }: Props = $props();
</script>

{#if message}
  <div class={["toast", `toast--${tone}`]} role="status" aria-live="polite">
    <Icon name={tone === "success" ? "check" : tone === "danger" ? "alert" : "info"} size={18} />
    <span>{message}</span>
    <button type="button" class="toast-close" aria-label="Cerrar aviso" onclick={ondismiss}>
      <Icon name="close" size={16} />
    </button>
  </div>
{/if}

<style>
  .toast {
    position: fixed;
    right: 1rem;
    bottom: 1rem;
    z-index: 80;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    max-width: min(26rem, calc(100vw - 2rem));
    padding: 0.7rem 0.75rem 0.7rem 0.95rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-full);
    background: var(--text);
    color: var(--bg);
    box-shadow: var(--shadow-lg);
    font-size: 0.88rem;
    font-weight: 650;
  }

  .toast--danger {
    background: var(--danger);
    color: #ffffff;
  }

  :root[data-theme="oscuro"] .toast--danger {
    color: #2a0906;
  }

  .toast-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.9rem;
    height: 1.9rem;
    margin-left: 0.15rem;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    flex: none;
  }

  .toast-close:hover {
    background: color-mix(in srgb, currentcolor 16%, transparent);
  }
</style>
