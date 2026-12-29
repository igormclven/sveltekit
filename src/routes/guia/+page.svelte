<script lang="ts">
  import Alert from "#lib/components/Alert.svelte";
  import Badge from "#lib/components/Badge.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import { DEFAULT_SITE_URL } from "#lib/site.js";

  const toc = [
    { href: "#inicio-rapido", label: "Inicio rápido" },
    { href: "#stack", label: "Stack" },
    { href: "#scripts", label: "Scripts" },
    { href: "#estructura", label: "Estructura" },
    { href: "#arquitectura", label: "Arquitectura" },
    { href: "#sveltekit-3", label: "SvelteKit 3" },
    { href: "#laboratorio", label: "Remote functions" },
    { href: "#entorno", label: "Variables de entorno" },
    { href: "#pruebas", label: "Pruebas" },
    { href: "#despliegue", label: "Despliegue en Vercel" },
    { href: "#personalizacion", label: "Personalización" },
    { href: "#decisiones", label: "Decisiones técnicas" },
  ];
</script>

<Seo
  title="Guía de inicio · SvelteKit"
  description="Guía completa de la plantilla SvelteKit 3: instalación, scripts, arquitectura, remote functions experimentales, pruebas, variables de entorno y despliegue en Vercel."
/>

<div class="guide-layout">
  <aside class="guide-toc" aria-labelledby="toc-titulo">
    <nav class="card card--pad toc-card" aria-label="Contenido de la guía">
      <h2 id="toc-titulo" class="toc-title">En esta guía</h2>
      <ol class="toc-list">
        {#each toc as item (item.href)}
          <li><a href={item.href}>{item.label}</a></li>
        {/each}
      </ol>
      <hr class="divider" />
      <a class="btn btn--secondary btn--sm toc-cta" href="/componentes">
        <Icon name="palette" size={16} />
        Ver componentes
      </a>
    </nav>
  </aside>

  <article class="prose guide-content">
    <header class="page-header">
      <p class="eyebrow">
        <Icon name="book" size={16} />
        Documentación
      </p>
      <h1>Guía de inicio</h1>
      <p class="lead">
        Todo lo necesario para arrancar, entender y personalizar esta plantilla de SvelteKit 3 con
        Svelte 5, TypeScript estricto y despliegue en Vercel.
      </p>
      <div class="cluster">
        <Badge tone="accent">SvelteKit 3.7.0</Badge>
        <Badge>Svelte 5.63.0</Badge>
        <Badge>Vite 8.4.6</Badge>
        <Badge>Node 26 LTS</Badge>
        <Badge>TypeScript 6.0.3</Badge>
      </div>
    </header>

    <section id="inicio-rapido">
      <h2>Inicio rápido</h2>
      <p>
        Requisitos: <strong>Node.js 26 LTS</strong> y npm. El proyecto incluye <code>.nvmrc</code>
        y{" "}
        <code>engines.node &gt;= 26</code>; <code>.npmrc</code> activa <code>engine-strict</code> para
        avisar si la versión no coincide.
      </p>
      <pre><code
          >nvm use
npm install
npm run dev</code
        ></pre>
      <p>
        Abre <code>http://localhost:5173</code>. La app arranca con cinco tareas de ejemplo
        guardadas en <code>localStorage</code>; puedes restaurarlas o vaciarlas desde{" "}
        <a href="/tareas">Tareas</a>.
      </p>
    </section>

    <section id="stack">
      <h2>Stack y versiones</h2>
      <p>
        Las versiones están fijadas de forma exacta en <code>package.json</code> y bloqueadas en{" "}
        <code>package-lock.json</code> para que la plantilla sea reproducible.
      </p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Pieza</th>
              <th scope="col">Versión</th>
              <th scope="col">Notas</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Node.js</td><td><code>26 LTS</code></td><td>
                <code>.nvmrc</code> y <code>engines.node &gt;= 26</code>
              </td>
            </tr>
            <tr>
              <td>SvelteKit</td><td><code>3.7.0</code></td><td>
                Configuración en <code>vite.config.ts</code>
              </td>
            </tr>
            <tr>
              <td>Svelte</td><td><code>5.63.0</code></td><td>
                Runes, snippets y modo runes forzado
              </td>
            </tr>
            <tr>
              <td>Vite</td><td><code>8.4.6</code></td><td>
                <code>@sveltejs/vite-plugin-svelte</code> 7.4.0
              </td>
            </tr>
            <tr>
              <td>Adaptador</td><td><code>@sveltejs/adapter-vercel 7.0.5</code></td><td>
                Runtime <code>nodejs26.x</code>
              </td>
            </tr>
            <tr>
              <td>TypeScript</td><td><code>6.0.3</code></td><td>
                Estricto; ver decisiones técnicas
              </td>
            </tr>
            <tr>
              <td>ESLint / Prettier</td><td><code>10.17.0</code> / <code>3.10.3</code></td><td>
                <code>typescript-eslint</code> 8.79.0 y <code>prettier-plugin-svelte</code> 4.2.0
              </td>
            </tr>
            <tr>
              <td>Vitest</td><td><code>5.1.2</code></td><td>
                Testing Library para Svelte 5.4.2 y jsdom 31.3.0
              </td>
            </tr>
            <tr>
              <td>Playwright</td><td><code>1.66.1</code></td><td>
                Con <code>@axe-core/playwright</code> 4.14.1
              </td>
            </tr>
            <tr>
              <td>Valibot</td><td><code>1.6.0</code></td><td>
                Validación Standard Schema en remote functions
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="scripts">
      <h2>Scripts</h2>
      <pre><code
          >npm run dev          # servidor de desarrollo con Vite
npm run build        # build de producción y salida para Vercel
npm run preview      # sirve el build de producción
npm run lint         # ESLint 10 con configuración plana
npm run typecheck    # svelte-kit sync + svelte-check
npm run format       # Prettier con plugin de Svelte
npm run format:check # comprueba el formato sin modificar
npm test             # pruebas unitarias y de componentes con Vitest
npm run test:e2e     # Playwright + axe-core
npm run check        # formato, lint, tipos, tests unitarios y build</code
        ></pre>
    </section>

    <section id="estructura">
      <h2>Estructura del proyecto</h2>
      <pre><code
          >src/
  app.html                  # plantilla HTML y script de tema sin destello
  app.css                   # tokens de diseño, modo oscuro y utilidades
  app.d.ts                  # tipos globales de la app
  env.ts                    # defineEnvVars para PUBLIC_SITE_URL
  lib/
    components/             # Button, Badge, Alert, Tabs, TaskCard, ...
    preferences/            # cookie, validación y tema
    tasks/                  # tipos, validación, storage, selectores y store runes
    dates.ts                # fechas locales en español
    lab.ts                  # lógica pura de la demo experimental
    site.ts, navigation.ts  # marca, metadatos y navegación
  routes/
    +layout.server.ts       # lee preferencias de la cookie en SSR
    +layout.svelte          # cabecera, pie, tema y carga del store
    +page.svelte            # panel de inicio
    tareas/                 # gestor de tareas con CRUD local
    preferencias/           # form action que guarda la cookie
    componentes/            # catálogo interactivo de UI
    laboratorio/            # remote functions experimentales
    guia/                   # esta documentación
    sitemap.xml/, robots.txt/
static/                     # favicon, imagen Open Graph
tests/                      # Vitest + Testing Library
e2e/                        # Playwright + axe-core
.github/dependabot.yml      # actualizaciones npm semanales</code
        ></pre>
    </section>

    <section id="arquitectura">
      <h2>Arquitectura y datos</h2>
      <h3>Tareas en el navegador</h3>
      <p>
        Las tareas se guardan bajo la clave <code>sveltekit:tasks:v1</code> con la forma{" "}
        <code>{`{ version: 1, tasks: Task[] }`}</code>. El módulo{" "}
        <code>src/lib/tasks/storage.ts</code> parsea y sanea el JSON: descarta tareas inválidas,
        duplicadas o con versiones desconocidas. El store{" "}
        <code>src/lib/tasks/tasks-store.svelte.ts</code> usa runes y se inicializa tras el montaje,
        de modo que el SSR no accede a <code>localStorage</code> ni provoca errores de hidratación.
        También escucha el evento <code>storage</code> para sincronizar pestañas.
      </p>
      <h3>Perfil y tema en una cookie</h3>
      <p>
        <a href="/preferencias">Preferencias</a> envía un formulario a una{" "}
        <code>+page.server.ts</code> con una <code>form action</code> que valida los datos y guarda
        la cookie legible <code>sveltekit_prefs</code> (JSON codificado, un año de caducidad,{" "}
        <code>SameSite=Lax</code>). El <code>+layout.server.ts</code> la lee en cada petición y pasa
        las preferencias al layout y a las páginas. Un script mínimo en <code>app.html</code> aplica el
        tema antes del primer pintado para evitar destellos.
      </p>
      <h3>Formularios progresivos</h3>
      <p>
        El formulario de preferencias funciona sin JavaScript (POST nativo) y se mejora con{" "}
        <code>enhance</code> de <code>$app/forms</code> usando la sintaxis de attachments de Svelte
        5. La validación del servidor usa <code>fail(422, ...)</code> y devuelve errores por campo y los
        valores enviados.
      </p>
    </section>

    <section id="sveltekit-3">
      <h2>Qué aporta SvelteKit 3 en esta plantilla</h2>
      <ul>
        <li>
          <strong>Configuración en Vite:</strong> ya no existe <code>svelte.config.js</code>; el
          adaptador, los flags y las opciones del compilador viven en <code>vite.config.ts</code>.
        </li>
        <li>
          <strong>Alias <code>#lib</code>:</strong> se declara con{" "}
          <code>imports</code> en <code>package.json</code> (subpath imports de Node) en lugar de{" "}
          <code>$lib</code>, y los imports llevan extensión <code>.js</code>.
        </li>
        <li>
          <strong><code>$app/state</code>:</strong> sustituye a <code>$app/stores</code>; se lee{" "}
          <code>page.url.pathname</code> o <code>page.data</code> sin prefijo <code>$</code>.
        </li>
        <li>
          <strong><code>$app/env</code> y <code>defineEnvVars</code>:</strong> las variables se
          declaran en <code>src/env.ts</code> y se importan desde <code>$app/env/public</code>
          o{" "}
          <code>$app/env/private</code>.
        </li>
        <li>
          <strong>Cookies con cookie v2:</strong> nombres solo ASCII, <code>path</code> por defecto{" "}
          <code>/</code> y API <code>cookies.set</code>/<code>get</code> de SvelteKit.
        </li>
        <li>
          <strong>tsconfig:</strong> <code>tsconfig.json</code> extiende{" "}
          <code>$app/tsconfig</code> y declara sus propios <code>include</code>.
        </li>
        <li>
          <strong>Errores y redirecciones:</strong> <code>error(status, mensaje, extras)</code>
          y{" "}
          <code>redirect</code> mantienen la nueva firma; la página{" "}
          <code>+error.svelte</code> usa <code>page.status</code>.
        </li>
      </ul>
    </section>

    <section id="laboratorio">
      <h2>Remote functions experimentales</h2>
      <Alert tone="warning" title="API experimental" role="note">
        <p>
          <code>remote functions</code> y <code>async Svelte</code> aún son experimentales en
          SvelteKit 3.7.0 y pueden cambiar. Esta plantilla los aísla en{" "}
          <a href="/laboratorio">/laboratorio</a> y no los usa en la app principal.
        </p>
      </Alert>
      <p>Se habilitan en <code>vite.config.ts</code>:</p>
      <pre><code
          >{`sveltekit({
  experimental: { remoteFunctions: true },
  compilerOptions: {
    runes: ({ filename }) => /* ... */,
    experimental: { async: true },
  },
})`}</code
        ></pre>
      <p>
        En <code>src/routes/laboratorio/datos.remote.ts</code> hay tres ejemplos validados con Valibot:
      </p>
      <ul>
        <li>
          <code>recomendarSiguiente</code>: una <code>query</code> con argumentos validados que se
          resuelve con <code>await</code> dentro de un <code>&lt;svelte:boundary&gt;</code> con
          estados <em>pending</em> y <em>failed</em>.
        </li>
        <li>
          <code>registrarSugerencia</code>: un <code>form</code> remoto con campos{" "}
          <code>.as("text")</code>, <code>issues()</code>, estado <code>pending</code> y resultado efímero;
          funciona sin JavaScript.
        </li>
        <li>
          <code>sellarRevision</code>: un <code>command</code> que lee y escribe una cookie con{" "}
          <code>getRequestEvent()</code> y refresca la query con <code>refresh()</code> en la misma petición
          (single-flight).
        </li>
      </ul>
      <p>
        No hay base de datos: la cookie de revisión caduca a los 7 días y la sugerencia no se
        persiste. Si necesitas datos persistentes, sustituye esas funciones por tu API o base de
        datos manteniendo la validación con Standard Schema.
      </p>
    </section>

    <section id="entorno">
      <h2>Variables de entorno</h2>
      <p>
        No hay variables obligatorias. <code>PUBLIC_SITE_URL</code> es opcional y se valida en{" "}
        <code>src/env.ts</code>: acepta solo <code>http</code> o <code>https</code>, quita la barra
        final y se usa en canonical, Open Graph, <code>sitemap.xml</code> y <code>robots.txt</code>.
        Si está vacía se usa <code>{DEFAULT_SITE_URL}</code>.
      </p>
      <pre><code
          ># .env.example
# Opcional. Si no se define, se usa {DEFAULT_SITE_URL}
PUBLIC_SITE_URL=</code
        ></pre>
    </section>

    <section id="pruebas">
      <h2>Pruebas y calidad</h2>
      <ul>
        <li>
          <strong>Vitest + Testing Library:</strong> fechas, validación y saneamiento de tareas,
          almacenamiento y corrupción de datos, selectores de filtros/estadísticas, preferencias y
          componentes interactivos como <code>TaskForm</code>, <code>TaskCard</code>,{" "}
          <code>FormDemo</code>, <code>Tabs</code> y <code>Counter</code>.
        </li>
        <li>
          <strong>Playwright + axe-core:</strong> navegación y metadatos, flujo completo de tareas con
          persistencia y reset, preferencias con cookie y SSR, validación del formulario, laboratorio
          experimental, 404, sitemap, robots, menú móvil, tema y auditoría WCAG 2.1 A/AA en escritorio
          y móvil.
        </li>
        <li>
          <strong>ESLint 10 + Prettier + svelte-check:</strong> reglas recomendadas de TypeScript, Svelte
          y Prettier, con comprobación estricta de tipos.
        </li>
      </ul>
      <pre><code
          >npm run check
npm run test:e2e
npm audit</code
        ></pre>
    </section>

    <section id="despliegue">
      <h2>Despliegue en Vercel</h2>
      <p>
        El repositorio usa <code>@sveltejs/adapter-vercel</code> con runtime{" "}
        <code>nodejs26.x</code>. No incluye <code>.github/workflows/ci.yml</code>: Vercel detecta
        SvelteKit, ejecuta el build y publica las funciones. No hace falta <code>vercel.json</code>
        ni tocar la configuración del proyecto desde el dashboard.
      </p>
      <ol>
        <li>Importa el repositorio en Vercel (o conecta una rama para obtener una preview).</li>
        <li>
          Opcional: define <code>PUBLIC_SITE_URL</code> en Production y Preview si quieres fijar la URL
          canónica.
        </li>
        <li>Despliega y comprueba las rutas, el canonical y las funciones del laboratorio.</li>
      </ol>
      <p>
        Sin <code>PUBLIC_SITE_URL</code>, la URL canónica es <code>{DEFAULT_SITE_URL}</code>.
      </p>
    </section>

    <section id="personalizacion">
      <h2>Personalización</h2>
      <ul>
        <li><strong>Marca y metadatos:</strong> <code>src/lib/site.ts</code>.</li>
        <li><strong>Navegación:</strong> <code>src/lib/navigation.ts</code>.</li>
        <li><strong>Colores y tema:</strong> variables CSS en <code>src/app.css</code>.</li>
        <li>
          <strong>Tareas de ejemplo:</strong> <code>SEED_TASKS</code> en
          <code>src/lib/tasks/storage.ts</code>.
        </li>
        <li>
          <strong>Preferencias y cookie:</strong> <code>src/lib/preferences/preferences.ts</code>.
        </li>
        <li>
          <strong>Componentes:</strong> <code>src/lib/components/</code> y su catálogo en
          <code>/componentes</code>.
        </li>
        <li>
          <strong>Laboratorio:</strong> <code>src/routes/laboratorio/</code>; puedes eliminarlo y
          quitar los flags experimentales si no lo necesitas.
        </li>
      </ul>
    </section>

    <section id="decisiones">
      <h2>Decisiones técnicas</h2>
      <ul>
        <li>
          <strong>TypeScript 6.0.3 en lugar de 7.1.2:</strong> SvelteKit 3 y
          <code>svelte-check</code>{" "}
          aceptan TypeScript 7, pero <code>typescript-eslint</code> 8.79.0 declara el peer{" "}
          <code>&gt;=4.8.4 &lt;6.1.0</code>. Usar 6.0.3 permite lint completo con reglas de tipos y
          es la misma versión que el resto de plantillas. Dependabot avisará cuando exista soporte.
        </li>
        <li>
          <strong><code>adapter-vercel</code> directo:</strong> evita la indirección de{" "}
          <code>adapter-auto</code> y fija el runtime de las funciones en Node 26.
        </li>
        <li>
          <strong>Sin backend ni base de datos:</strong> las tareas viven en
          <code>localStorage</code>{" "}
          y las preferencias en cookies; la plantilla funciona recién clonada y en cualquier preview de
          Vercel.
        </li>
        <li>
          <strong>Sin librería de UI:</strong> tokens CSS y componentes propios con HTML nativo reducen
          dependencias y facilitan la accesibilidad. Valibot es la única dependencia de runtime y se usa
          para validar las remote functions.
        </li>
        <li>
          <strong>Dependencias fijadas:</strong> versiones exactas y
          <code>package-lock.json</code>{" "}
          versionados. Dependabot abre PRs semanales agrupadas de npm; revisa a mano las propuestas de
          SvelteKit, Svelte o TypeScript mayores.
        </li>
      </ul>
    </section>

    <section id="licencia">
      <h2>Licencia</h2>
      <p>
        Distribuido bajo licencia MIT. Consulta el archivo <code>LICENSE</code>. Svelte y SvelteKit
        son proyectos de la Svelte Society publicados bajo licencia MIT y se consumen como
        dependencias npm.
      </p>
    </section>
  </article>
</div>

<style>
  .guide-layout {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr);
    align-items: start;
    gap: clamp(1.25rem, 4vw, 2.75rem);
  }

  .guide-toc {
    position: sticky;
    top: calc(var(--header-height) + 1rem);
  }

  .toc-card {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .toc-title {
    margin: 0;
    font-size: 0.85rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .toc-list {
    margin: 0.5rem 0 0;
    padding-left: 1.2rem;
    color: var(--text-muted);
    font-size: 0.88rem;
    line-height: 1.7;
  }

  .toc-list a {
    color: var(--text-muted);
    text-decoration: none;
    font-weight: 600;
  }

  .toc-list a:hover {
    color: var(--accent-ink);
    text-decoration: underline;
  }

  .toc-cta {
    justify-content: center;
  }

  .guide-content {
    min-width: 0;
  }

  .guide-content .page-header {
    margin-bottom: 1.5rem;
  }

  .guide-content section {
    scroll-margin-top: calc(var(--header-height) + 1rem);
  }

  .guide-content section + section {
    margin-top: 2.5rem;
    padding-top: 0.25rem;
  }

  .guide-content h2 {
    margin-top: 0;
  }

  .guide-content h3 {
    margin-top: 1.4rem;
    font-size: 1.05rem;
  }

  .guide-content p,
  .guide-content li {
    color: var(--text-muted);
  }

  .guide-content pre {
    margin: 0.9rem 0 1.1rem;
  }

  .guide-content :global(.alert) {
    margin: 0.9rem 0;
  }

  .table-wrap {
    margin: 1rem 0 1.25rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 0.88rem;
  }

  th,
  td {
    padding: 0.65rem 0.85rem;
    border-bottom: 1px solid var(--border);
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }

  th:first-child,
  td:first-child {
    width: 22%;
  }

  th:last-child,
  td:last-child {
    width: 46%;
  }

  th {
    background: var(--surface-muted);
    color: var(--text);
    font-size: 0.78rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  tr:last-child td {
    border-bottom: 0;
  }

  td {
    color: var(--text-muted);
  }

  @media (max-width: 900px) {
    .guide-layout {
      grid-template-columns: 1fr;
    }

    .guide-toc {
      position: static;
    }

    .toc-list {
      columns: 2;
    }
  }

  @media (max-width: 520px) {
    .toc-list {
      columns: 1;
    }
  }
</style>
