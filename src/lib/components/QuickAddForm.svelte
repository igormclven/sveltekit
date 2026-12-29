<script lang="ts">
  import { tick } from "svelte";
  import Button from "./Button.svelte";
  import type { TaskInput, TaskPriority } from "#lib/tasks/types.js";
  import { TITLE_MAX_LENGTH, validateTaskInput } from "#lib/tasks/validation.js";

  interface Props {
    onadd: (input: TaskInput) => void;
  }

  let { onadd }: Props = $props();
  const uid = $props.id();
  const inputId = `${uid}-quick-title`;
  const errorId = `${uid}-quick-error`;

  let title = $state("");
  let priority = $state<TaskPriority>("media");
  let error = $state("");

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const result = validateTaskInput({
      title,
      notes: "",
      priority,
      status: "pendiente",
      dueDate: null,
    });
    if (!result.valid) {
      error = result.errors.title ?? "No se pudo añadir la tarea.";
      await tick();
      document.getElementById(inputId)?.focus();
      return;
    }
    error = "";
    onadd(result.value);
    title = "";
    priority = "media";
  }
</script>

<form class="quick-add" novalidate onsubmit={handleSubmit}>
  <div class="field quick-field">
    <label class="field__label" for={inputId}>Añadir una tarea rápida</label>
    <input
      id={inputId}
      class="input"
      name="title"
      type="text"
      maxlength={TITLE_MAX_LENGTH}
      placeholder="¿Qué quieres hacer hoy?"
      bind:value={title}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? errorId : undefined}
      oninput={() => (error = "")}
    />
  </div>
  <div class="field quick-priority">
    <label class="field__label" for={`${uid}-quick-priority`}>Prioridad</label>
    <select id={`${uid}-quick-priority`} class="select" name="priority" bind:value={priority}>
      <option value="alta">Alta</option>
      <option value="media">Media</option>
      <option value="baja">Baja</option>
    </select>
  </div>
  <Button type="submit" icon="plus">Añadir</Button>
  {#if error}
    <p class="field__error quick-error" id={errorId} role="alert">{error}</p>
  {/if}
</form>

<style>
  .quick-add {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.75rem;
  }

  .quick-field {
    flex: 2 1 230px;
  }

  .quick-priority {
    flex: 0 1 130px;
  }

  .quick-error {
    flex-basis: 100%;
    margin: 0;
  }
</style>
