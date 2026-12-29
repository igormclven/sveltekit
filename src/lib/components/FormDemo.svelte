<script lang="ts">
  import { tick } from "svelte";
  import Alert from "./Alert.svelte";
  import Button from "./Button.svelte";

  interface Errors {
    name?: string;
    email?: string;
  }

  let name = $state("");
  let email = $state("");
  let plan = $state("inicio");
  let newsletter = $state(true);
  let errors = $state<Errors>({});
  let submitted = $state(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Escribe al menos 2 caracteres.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Escribe un correo válido.";
    errors = next;
    submitted = Object.keys(next).length === 0;
    if (!submitted) {
      await tick();
      if (next.name) document.getElementById("demo-nombre")?.focus();
      else if (next.email) document.getElementById("demo-email")?.focus();
    }
  }
</script>

<form class="demo-form" novalidate onsubmit={handleSubmit}>
  <div class="field">
    <label class="field__label" for="demo-nombre">Nombre</label>
    <input
      id="demo-nombre"
      class="input"
      type="text"
      name="name"
      placeholder="Tu nombre"
      bind:value={name}
      aria-invalid={errors.name ? "true" : undefined}
      aria-describedby={errors.name ? "demo-nombre-error" : undefined}
    />
    {#if errors.name}
      <p class="field__error" id="demo-nombre-error">{errors.name}</p>
    {/if}
  </div>
  <div class="field">
    <label class="field__label" for="demo-email">Correo electrónico</label>
    <input
      id="demo-email"
      class="input"
      type="email"
      name="email"
      placeholder="hola@ejemplo.com"
      bind:value={email}
      aria-invalid={errors.email ? "true" : undefined}
      aria-describedby={errors.email ? "demo-email-error" : undefined}
    />
    {#if errors.email}
      <p class="field__error" id="demo-email-error">{errors.email}</p>
    {/if}
  </div>
  <div class="demo-grid">
    <div class="field">
      <label class="field__label" for="demo-plan">Plan</label>
      <select id="demo-plan" class="select" name="plan" bind:value={plan}>
        <option value="inicio">Inicio</option>
        <option value="equipo">Equipo</option>
        <option value="empresa">Empresa</option>
      </select>
    </div>
    <label class="checkbox demo-check">
      <input type="checkbox" name="newsletter" bind:checked={newsletter} />
      <span>Quiero recibir novedades</span>
    </label>
  </div>
  <div class="cluster">
    <Button type="submit" icon="check">Probar formulario</Button>
    <button
      type="button"
      class="btn btn--ghost"
      onclick={() => {
        name = "";
        email = "";
        plan = "inicio";
        newsletter = true;
        errors = {};
        submitted = false;
      }}
    >
      Limpiar
    </button>
  </div>
  {#if submitted}
    <Alert tone="success" title="Formulario válido" role="status">
      <p>
        Hola {name.trim()}, hemos validado <strong>{email.trim()}</strong> con el plan{" "}
        <strong>{plan}</strong>{newsletter ? " y aceptas recibir novedades" : ""}.
      </p>
    </Alert>
  {/if}
</form>

<style>
  .demo-form {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .demo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
    align-items: end;
    gap: 0.9rem;
  }

  .demo-check {
    min-height: 2.7rem;
    padding-bottom: 0.55rem;
  }
</style>
