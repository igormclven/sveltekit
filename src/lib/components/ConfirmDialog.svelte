<script lang="ts">
  interface Props {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: "default" | "danger";
    onconfirm: () => void;
    oncancel: () => void;
  }

  let {
    open,
    title,
    description,
    confirmLabel = "Confirmar",
    cancelLabel = "Cancelar",
    tone = "default",
    onconfirm,
    oncancel,
  }: Props = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;
  let dialog: HTMLDialogElement | undefined = $state();

  $effect(() => {
    const element = dialog;
    if (!element) return;
    if (open && !element.open) {
      if (typeof element.showModal === "function") element.showModal();
      else element.setAttribute("open", "");
    } else if (!open && element.open) {
      if (typeof element.close === "function") element.close();
      else element.removeAttribute("open");
    }
  });

  function handleCancel(event: Event) {
    event.preventDefault();
    oncancel();
  }

  function handleClose() {
    if (open) oncancel();
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialog) oncancel();
  }
</script>

<dialog
  bind:this={dialog}
  class="confirm-dialog"
  aria-labelledby={titleId}
  aria-describedby={descriptionId}
  oncancel={handleCancel}
  onclose={handleClose}
  onclick={handleBackdropClick}
>
  <div class="dialog-panel">
    <h2 id={titleId} class="dialog-title">{title}</h2>
    <p id={descriptionId} class="muted">{description}</p>
    <div class="dialog-actions">
      <button type="button" class="btn btn--secondary" onclick={oncancel}>{cancelLabel}</button>
      <button
        type="button"
        class={["btn", tone === "danger" ? "btn--danger" : "btn--primary"]}
        onclick={onconfirm}
      >
        {confirmLabel}
      </button>
    </div>
  </div>
</dialog>

<style>
  .confirm-dialog {
    width: min(30rem, calc(100vw - 2rem));
    padding: 0;
    border: 0;
    border-radius: var(--radius-lg);
    background: transparent;
    color: var(--text);
  }

  .confirm-dialog::backdrop {
    background: rgb(15 12 10 / 55%);
    backdrop-filter: blur(3px);
  }

  .dialog-panel {
    padding: 1.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    box-shadow: var(--shadow-lg);
  }

  .dialog-title {
    margin-bottom: 0.5rem;
    font-size: 1.3rem;
  }

  .dialog-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.6rem;
    margin-top: 1.35rem;
  }
</style>
