<script lang="ts">
  const year = new Date().getFullYear();
</script>

<footer class="site-footer">
  <div class="container footer-inner">
    <div>
      <p class="footer-title">SvelteKit · Gestor de tareas</p>
      <p class="small muted">
        Plantilla base con SvelteKit 3, Svelte 5 y TypeScript para desplegar en Vercel.
      </p>
    </div>
    <nav aria-label="Enlaces del pie">
      <ul class="footer-links">
        <li><a href="/guia">Guía</a></li>
        <li><a href="/componentes">Componentes</a></li>
        <li>
          <a href="https://svelte.dev/docs/kit" rel="noreferrer" target="_blank">
            Docs de SvelteKit
          </a>
        </li>
      </ul>
    </nav>
    <p class="small muted footer-license">© {year} igormclven · Licencia MIT</p>
  </div>
</footer>

<style>
  .site-footer {
    margin-top: auto;
    border-top: 1px solid var(--border);
    background: var(--surface-muted);
  }

  .footer-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.25rem 2rem;
    padding-block: 2rem;
  }

  .footer-title {
    margin-bottom: 0.25rem;
    font-weight: 800;
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.2rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .footer-links a {
    color: var(--text-muted);
  }

  .footer-links a:hover {
    color: var(--accent-ink);
  }

  .footer-license {
    width: 100%;
  }
</style>
