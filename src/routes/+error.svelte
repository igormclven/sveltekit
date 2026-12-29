<script lang="ts">
  import { page } from "$app/state";
  import Seo from "#lib/components/Seo.svelte";
  import Icon from "#lib/components/Icon.svelte";

  const isNotFound = $derived(page.status === 404);
  const title = $derived(isNotFound ? "Página no encontrada" : "Algo ha salido mal");
  const description = $derived(
    isNotFound
      ? "La página que buscas no existe o se ha movido."
      : "Ha ocurrido un error inesperado al cargar esta página.",
  );
</script>

<Seo title={`${title} · SvelteKit`} {description} />

<section class="error-page">
  <p class="error-code" aria-hidden="true">{page.status}</p>
  <p class="eyebrow">
    <Icon name="alert" size={16} />
    Error {page.status}
  </p>
  <h1>{title}</h1>
  <p class="lead">{description}</p>
  {#if !isNotFound && page.error?.message}
    <p class="small muted error-detail">{page.error.message}</p>
  {/if}
  <div class="cluster">
    <a class="btn btn--primary" href="/">
      <Icon name="home" size={18} />
      Volver al inicio
    </a>
    <a class="btn btn--secondary" href="/tareas">
      <Icon name="tasks" size={18} />
      Ir a mis tareas
    </a>
  </div>
</section>

<style>
  .error-page {
    max-width: 620px;
    padding-block: clamp(1rem, 6vw, 4rem);
  }

  .error-code {
    margin: 0 0 0.5rem;
    color: var(--accent-strong);
    font-size: clamp(5rem, 18vw, 9rem);
    font-weight: 900;
    line-height: 0.9;
    letter-spacing: -0.06em;
  }

  .error-detail {
    padding: 0.75rem 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-muted);
  }
</style>
