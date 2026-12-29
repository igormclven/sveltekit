<script lang="ts">
  import { fly } from "svelte/transition";
  import Alert from "#lib/components/Alert.svelte";
  import Badge from "#lib/components/Badge.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import { formatLongDate, todayKey } from "#lib/dates.js";
  import { toTaskSummary, type LabRevision } from "#lib/lab.js";
  import { taskStore } from "#lib/tasks/tasks-store.svelte.js";
  import LabRecommendation from "./LabRecommendation.svelte";
  import { obtenerRevision, registrarSugerencia, sellarRevision } from "./datos.remote.js";
  import type { PageProps } from "./$types.js";

  let { data }: PageProps = $props();

  const preferences = $derived(data.preferences);
  const ready = $derived(taskStore.ready);
  const summaries = $derived(taskStore.tasks.map(toTaskSummary));
  const today = $derived(todayKey(new Date()));
  const revision = obtenerRevision();

  let note = $state("");
  let saving = $state(false);
  let message = $state("");
  let errorMessage = $state("");

  const lastRevision = $derived<LabRevision | null>(revision.current ?? null);

  async function seal() {
    if (saving) return;
    errorMessage = "";
    message = "";
    const trimmed = note.trim();
    if (trimmed.length < 3 || trimmed.length > 80) {
      errorMessage = "La nota debe tener entre 3 y 80 caracteres.";
      return;
    }
    saving = true;
    try {
      const result = await sellarRevision({ tasks: summaries, note: trimmed });
      message = `Revisión #${result.revisions} sellada con ${result.lastCount} tareas activas.`;
      note = "";
    } catch {
      errorMessage = "No se pudo sellar la revisión. Inténtalo de nuevo.";
    } finally {
      saving = false;
    }
  }
</script>

<Seo
  title="Laboratorio experimental · SvelteKit"
  description="Demo aislada de remote functions y async Svelte en SvelteKit 3: query, form, command, validación con Valibot y cookies."
/>

<header class="page-header">
  <p class="eyebrow">
    <Icon name="flask" size={16} />
    Laboratorio
  </p>
  <div class="cluster title-row">
    <h1>Remote functions experimentales</h1>
    <Badge tone="warning">Experimental</Badge>
  </div>
  <p class="lead">
    SvelteKit 3 incluye <code>query</code>, <code>form</code> y <code>command</code> para comunicar cliente
    y servidor con tipado y validación. Todavía son experimentales: esta página los aísla del resto de
    la app para que puedas probarlos sin comprometer la plantilla estable.
  </p>
</header>

<Alert tone="warning" title="Funciones experimentales" role="note">
  <p>
    Se activan con <code>experimental.remoteFunctions</code> y{" "}
    <code>compilerOptions.experimental.async</code> en <code>vite.config.ts</code>. La API puede
    cambiar en versiones menores de SvelteKit; revisa la guía antes de usarlas en producción.
  </p>
</Alert>

<div class="lab-grid">
  <section class="card card--pad" aria-labelledby="lab-query-titulo">
    <div class="card-heading">
      <div>
        <p class="tech-label"><code>query</code> + <code>await</code></p>
        <h2 id="lab-query-titulo">Siguiente tarea recomendada</h2>
      </div>
      <Badge tone="info">Lectura</Badge>
    </div>
    <p class="muted small">
      La página envía un resumen de tus tareas locales a una función remota validada con Valibot. El
      resultado se renderiza con <code>await</code> dentro de un
      <code>&lt;svelte:boundary&gt;</code>.
    </p>

    {#if !ready}
      <div class="placeholder" role="status">Cargando tus tareas locales…</div>
    {:else}
      <svelte:boundary>
        <LabRecommendation tasks={summaries} {today} />
        {#snippet pending()}
          <div class="placeholder" role="status">Calculando recomendación en el servidor…</div>
        {/snippet}
        {#snippet failed(error, reset)}
          <div class="placeholder placeholder--error" role="alert">
            <p>No se pudo calcular la recomendación: {String(error)}</p>
            <button type="button" class="btn btn--secondary btn--sm" onclick={reset}>
              Reintentar
            </button>
          </div>
        {/snippet}
      </svelte:boundary>
    {/if}
  </section>

  <section class="card card--pad" aria-labelledby="lab-form-titulo">
    <div class="card-heading">
      <div>
        <p class="tech-label"><code>form</code> remoto</p>
        <h2 id="lab-form-titulo">Enviar una sugerencia</h2>
      </div>
      <Badge tone="accent">Escritura</Badge>
    </div>
    <p class="muted small">
      Un formulario real que funciona sin JavaScript y se mejora progresivamente. No persiste datos:
      el servidor valida y devuelve una confirmación efímera.
    </p>

    <form {...registrarSugerencia} class="lab-form" novalidate>
      <div class="field">
        <label class="field__label" for="sugerencia-titulo">Título de la sugerencia</label>
        <input
          id="sugerencia-titulo"
          class="input"
          {...registrarSugerencia.fields.title.as("text")}
        />
        {#each registrarSugerencia.fields.title.issues() ?? [] as issue, index (index)}
          <p class="field__error">{issue.message}</p>
        {/each}
      </div>

      <div class="field">
        <label class="field__label" for="sugerencia-categoria">Categoría</label>
        <select
          id="sugerencia-categoria"
          class="select"
          {...registrarSugerencia.fields.category.as("select")}
        >
          <option value="tarea">Tarea</option>
          <option value="mejora">Mejora</option>
          <option value="documentacion">Documentación</option>
        </select>
        {#each registrarSugerencia.fields.category.issues() ?? [] as issue, index (index)}
          <p class="field__error">{issue.message}</p>
        {/each}
      </div>

      <div class="field">
        <label class="field__label" for="sugerencia-detalles">
          Detalles <span class="muted small">(opcional)</span>
        </label>
        <textarea
          id="sugerencia-detalles"
          class="textarea"
          rows="3"
          {...registrarSugerencia.fields.details.as("text")}></textarea>
        {#each registrarSugerencia.fields.details.issues() ?? [] as issue, index (index)}
          <p class="field__error">{issue.message}</p>
        {/each}
      </div>

      <div class="cluster">
        <button
          type="submit"
          class="btn btn--primary"
          disabled={!!registrarSugerencia.pending}
          aria-busy={registrarSugerencia.pending ? "true" : undefined}
        >
          <Icon name="plus" size={18} />
          {registrarSugerencia.pending ? "Enviando…" : "Enviar sugerencia"}
        </button>
      </div>

      {#if registrarSugerencia.result?.ok}
        <div in:fly={{ y: 6, duration: 160 }}>
          <Alert tone="success" title="Sugerencia recibida" role="status">
            <p>{registrarSugerencia.result.message}</p>
          </Alert>
        </div>
      {/if}
    </form>
  </section>

  <section class="card card--pad lab-wide" aria-labelledby="lab-command-titulo">
    <div class="card-heading">
      <div>
        <p class="tech-label"><code>command</code> + single-flight</p>
        <h2 id="lab-command-titulo">Sellar una revisión</h2>
      </div>
      <Badge tone="success">Mutación</Badge>
    </div>
    <p class="muted small">
      Un <code>command</code> se invoca desde un evento, guarda una cookie desde el servidor con{" "}
      <code>getRequestEvent()</code> y refresca la query en la misma respuesta mediante{" "}
      <code>refresh()</code>. Sin base de datos ni configuración adicional.
    </p>

    <div class="revision-grid">
      <div class="revision-card">
        <p class="small muted">Estado de la cookie de revisión</p>
        {#if revision.loading}
          <p class="revision-status">Leyendo revisión…</p>
        {:else if revision.error}
          <p class="field__error">No se pudo leer la revisión.</p>
        {:else if lastRevision}
          <p class="revision-count">
            {lastRevision.revisions}
            {lastRevision.revisions === 1 ? "revisión sellada" : "revisiones selladas"}
          </p>
          <ul class="revision-meta small muted">
            <li>Última: {new Date(lastRevision.lastAt).toLocaleString("es-ES")}</li>
            <li>Tareas activas: {lastRevision.lastCount}</li>
            <li>Nota: «{lastRevision.note}»</li>
          </ul>
        {:else}
          <p class="revision-status">Aún no has sellado ninguna revisión.</p>
        {/if}
        <p class="small muted">
          Hola{preferences.name ? `, ${preferences.name}` : ""} · Hoy es {formatLongDate(
            new Date(),
          )}.
        </p>
      </div>

      <div class="revision-form">
        <div class="field">
          <label class="field__label" for="revision-nota">Nota de la revisión</label>
          <input
            id="revision-nota"
            class="input"
            type="text"
            maxlength="80"
            placeholder="Ej. Revisión semanal del tablero"
            bind:value={note}
            aria-invalid={errorMessage ? "true" : undefined}
          />
        </div>
        {#if errorMessage}
          <p class="field__error" role="alert">{errorMessage}</p>
        {/if}
        {#if message}
          <p class="success-message" role="status">{message}</p>
        {/if}
        <div class="cluster">
          <button type="button" class="btn btn--primary" onclick={seal} disabled={saving}>
            <Icon name="check" size={18} />
            {saving ? "Sellando…" : "Sellar revisión"}
          </button>
          <span class="small muted">La cookie caduca en 7 días.</span>
        </div>
      </div>
    </div>
  </section>
</div>

<style>
  .title-row {
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .title-row h1 {
    margin: 0;
    font-size: clamp(1.85rem, 4.5vw, 3rem);
  }

  .lab-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }

  .lab-wide {
    grid-column: 1 / -1;
  }

  .card-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.6rem;
  }

  .card-heading h2 {
    margin: 0.15rem 0 0;
    font-size: 1.2rem;
  }

  .tech-label {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .placeholder {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6rem;
    margin-top: 1rem;
    padding: 1rem;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    color: var(--text-muted);
    font-size: 0.9rem;
  }

  .placeholder--error {
    color: var(--danger);
  }

  .lab-form {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    margin-top: 1rem;
  }

  .revision-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }

  .revision-card {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface-muted);
  }

  .revision-card p {
    margin: 0;
  }

  .revision-count {
    font-size: 1.5rem;
    font-weight: 850;
    letter-spacing: -0.03em;
  }

  .revision-status {
    font-weight: 750;
  }

  .revision-meta {
    margin: 0 0 0.55rem;
    padding-left: 1.1rem;
  }

  .revision-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .success-message {
    margin: 0;
    color: var(--success);
    font-size: 0.9rem;
    font-weight: 700;
  }
</style>
