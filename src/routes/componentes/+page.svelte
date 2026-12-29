<script lang="ts">
  import Alert from "#lib/components/Alert.svelte";
  import Badge from "#lib/components/Badge.svelte";
  import Button from "#lib/components/Button.svelte";
  import ConfirmDialog from "#lib/components/ConfirmDialog.svelte";
  import Counter from "#lib/components/Counter.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import FormDemo from "#lib/components/FormDemo.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import ProgressBar from "#lib/components/ProgressBar.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import StatCard from "#lib/components/StatCard.svelte";
  import Tabs from "#lib/components/Tabs.svelte";
  import TaskCard from "#lib/components/TaskCard.svelte";
  import Toast from "#lib/components/Toast.svelte";
  import { addDaysKey, todayKey } from "#lib/dates.js";
  import type { Task } from "#lib/tasks/types.js";

  const iconNames = [
    "sparkles",
    "tasks",
    "calendar",
    "clock",
    "check",
    "search",
    "edit",
    "trash",
    "settings",
    "palette",
    "book",
    "flask",
  ] as const;

  let progress = $state(60);
  let dialogOpen = $state(false);
  let dialogResult = $state("");
  let toast = $state("");
  let toastTone = $state<"success" | "info" | "danger">("success");
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let demoClicks = $state(0);

  const today = todayKey(new Date());
  let demoTask = $state<Task>({
    id: "demo",
    title: "Preparar la demo del catálogo",
    notes: "Marca la casilla, edita o elimina esta tarea de ejemplo.",
    priority: "alta",
    status: "en-curso",
    dueDate: addDaysKey(today, 1),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
  });

  function toggleDemoTask() {
    demoTask = {
      ...demoTask,
      status: demoTask.status === "completada" ? "pendiente" : "completada",
      completedAt: demoTask.status === "completada" ? null : new Date().toISOString(),
    };
  }

  function showToast(message: string, tone: "success" | "info" | "danger" = "success") {
    toast = message;
    toastTone = tone;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ""), 3500);
  }

  function confirmDialog() {
    dialogOpen = false;
    dialogResult = "Acción confirmada desde el diálogo.";
    showToast("Acción confirmada.");
  }

  function cancelDialog() {
    dialogOpen = false;
    dialogResult = "Diálogo cancelado sin cambios.";
  }
</script>

<Seo
  title="Componentes · SvelteKit"
  description="Catálogo interactivo de componentes accesibles de la plantilla: botones, badges, alertas, formularios, progreso, pestañas, diálogos y más."
/>

<header class="page-header">
  <p class="eyebrow">
    <Icon name="palette" size={16} />
    Catálogo de UI
  </p>
  <h1>Componentes reutilizables</h1>
  <p class="lead">
    Piezas construidas con Svelte 5, HTML nativo y tokens CSS, sin librerías de interfaz. Todas
    incluyen estados de foco, nombres accesibles y soporte para modo claro y oscuro.
  </p>
</header>

<div class="catalog">
  <section class="card card--pad" aria-labelledby="botones-titulo">
    <div class="section-head">
      <h2 id="botones-titulo">Botones y badges</h2>
      <p class="muted small">
        <code>Button.svelte</code> admite variantes, tamaño compacto, icono y estado de carga.
      </p>
    </div>
    <div class="cluster">
      <Button
        icon="sparkles"
        onclick={() => {
          demoClicks += 1;
          showToast(`Has pulsado el botón ${demoClicks} ${demoClicks === 1 ? "vez" : "veces"}.`);
        }}
      >
        Acción principal
      </Button>
      <Button variant="secondary" icon="book">Secundario</Button>
      <Button variant="ghost" icon="settings">Fantasma</Button>
      <Button variant="danger" icon="trash">Peligro</Button>
      <Button size="sm" variant="secondary">Pequeño</Button>
      <Button loading>Procesando…</Button>
      <Button disabled>Deshabilitado</Button>
    </div>
    <hr class="divider" />
    <div class="cluster">
      <Badge>Neutral</Badge>
      <Badge tone="accent">Acento</Badge>
      <Badge tone="success">Éxito</Badge>
      <Badge tone="warning">Aviso</Badge>
      <Badge tone="danger">Peligro</Badge>
      <Badge tone="info">Información</Badge>
    </div>
  </section>

  <section class="card card--pad" aria-labelledby="alertas-titulo">
    <div class="section-head">
      <h2 id="alertas-titulo">Alertas</h2>
      <p class="muted small">
        Mensajes con icono y color semántico; el componente acepta <code>role</code> para anunciar cambios
        a lectores de pantalla.
      </p>
    </div>
    <div class="stack">
      <Alert tone="info" title="Información">
        <p>Usa el modo sistema para seguir la preferencia de tu dispositivo.</p>
      </Alert>
      <Alert tone="success" title="Todo listo">
        <p>La tarea se ha guardado correctamente en tu navegador.</p>
      </Alert>
      <Alert tone="warning" title="Atención">
        <p>Las funciones remotas del laboratorio todavía son experimentales.</p>
      </Alert>
      <Alert tone="danger" title="Error de validación">
        <p>Revisa los campos marcados antes de enviar el formulario.</p>
      </Alert>
    </div>
  </section>

  <section class="card card--pad" aria-labelledby="formulario-titulo">
    <div class="section-head">
      <h2 id="formulario-titulo">Formularios</h2>
      <p class="muted small">
        Campos nativos etiquetados, mensajes de error asociados con <code>aria-describedby</code> y foco
        gestionado al corregir.
      </p>
    </div>
    <FormDemo />
  </section>

  <section class="card card--pad" aria-labelledby="progreso-titulo">
    <div class="section-head">
      <h2 id="progreso-titulo">Progreso y estadísticas</h2>
      <p class="muted small">
        <code>ProgressBar.svelte</code> expone <code>role="progressbar"</code> y valores ARIA.
      </p>
    </div>
    <div class="stack">
      <div class="field">
        <label class="field__label" for="demo-progreso">Valor de la barra: {progress}%</label>
        <input id="demo-progreso" type="range" min="0" max="100" step="5" bind:value={progress} />
      </div>
      <ProgressBar value={progress} label="Progreso de ejemplo" />
      <ProgressBar value={85} label="Objetivo semanal" tone="success" />
    </div>
    <hr class="divider" />
    <div class="grid grid--4">
      <StatCard label="Por hacer" value={4} hint="1 en curso" icon="tasks" tone="accent" />
      <StatCard label="Completadas" value={12} hint="5 esta semana" icon="check" tone="success" />
      <StatCard label="Para hoy" value={2} hint="Sin vencidas" icon="calendar" tone="warning" />
      <StatCard label="Avance" value="75%" hint="12 de 16 tareas" icon="sparkles" />
    </div>
  </section>

  <section class="card card--pad catalog-wide" aria-labelledby="tabs-titulo">
    <div class="section-head">
      <h2 id="tabs-titulo">Pestañas con snippets</h2>
      <p class="muted small">
        <code>Tabs.svelte</code> recibe el contenido como snippets de Svelte 5 y soporta flechas, Inicio
        y Fin con roving tabindex.
      </p>
    </div>
    <Tabs
      label="Ejemplos de características de Svelte 5"
      tabs={[
        { id: "runes", label: "Runes", content: runesTab },
        { id: "snippets", label: "Snippets", content: snippetsTab },
        { id: "motion", label: "Movimiento", content: motionTab },
      ]}
    />
  </section>

  <section class="card card--pad" aria-labelledby="contador-titulo">
    <div class="section-head">
      <h2 id="contador-titulo">Contador con spring</h2>
      <p class="muted small">
        Estado con <code>$state</code>, valor animado con <code>Spring.of()</code> de{" "}
        <code>svelte/motion</code> y botones con nombre accesible.
      </p>
    </div>
    <Counter />
  </section>

  <section class="card card--pad" aria-labelledby="dialogo-titulo">
    <div class="section-head">
      <h2 id="dialogo-titulo">Diálogo y avisos</h2>
      <p class="muted small">
        <code>ConfirmDialog.svelte</code> usa el elemento nativo <code>&lt;dialog&gt;</code>
        con{" "}
        <code>showModal()</code>, cierre con Escape y foco atrapado por el navegador.
      </p>
    </div>
    <div class="cluster">
      <Button variant="secondary" icon="alert" onclick={() => (dialogOpen = true)}>
        Abrir diálogo de confirmación
      </Button>
      <Button
        variant="ghost"
        icon="info"
        onclick={() => showToast("Este es un aviso temporal.", "info")}
      >
        Mostrar toast
      </Button>
      <Button
        variant="ghost"
        icon="alert"
        onclick={() => showToast("Aviso de error de ejemplo.", "danger")}
      >
        Toast de error
      </Button>
    </div>
    {#if dialogResult}
      <p class="small muted dialog-result" role="status">{dialogResult}</p>
    {/if}
  </section>

  <section class="card card--pad" aria-labelledby="tarea-titulo">
    <div class="section-head">
      <h2 id="tarea-titulo">Tarjeta de tarea y estado vacío</h2>
      <p class="muted small">
        <code>TaskCard.svelte</code> combina casilla nativa, badges y acciones con etiquetas accesibles.
      </p>
    </div>
    <div class="stack">
      <TaskCard
        task={demoTask}
        {today}
        ontoggle={toggleDemoTask}
        onedit={() => showToast("En el catálogo la edición es solo una demo.", "info")}
        ondelete={() => {
          demoTask = {
            ...demoTask,
            title: "Tarea restaurada",
            status: "pendiente",
            completedAt: null,
          };
          showToast("La tarjeta de ejemplo se ha restaurado.");
        }}
      />
      <EmptyState
        icon="sparkles"
        title="Estado vacío"
        description="Un mensaje claro y una acción opcional para cuando no hay contenido que mostrar."
      />
    </div>
  </section>

  <section class="card card--pad" aria-labelledby="iconos-titulo">
    <div class="section-head">
      <h2 id="iconos-titulo">Iconos SVG</h2>
      <p class="muted small">
        <code>Icon.svelte</code> centraliza un conjunto de iconos de trazo con{" "}
        <code>aria-hidden="true"</code>; el nombre accesible lo aporta el control que los contiene.
      </p>
    </div>
    <ul class="icon-grid">
      {#each iconNames as name (name)}
        <li class="icon-item">
          <Icon {name} size={22} />
          <span class="small muted">{name}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="card card--pad catalog-wide" aria-labelledby="acordeon-titulo">
    <div class="section-head">
      <h2 id="acordeon-titulo">Detalles desplegables</h2>
      <p class="muted small">
        Para contenidos plegables preferimos <code>&lt;details&gt;</code> nativo: accesible por teclado
        y sin JavaScript adicional.
      </p>
    </div>
    <div class="accordion">
      <details open>
        <summary>¿Cómo se gestionan los estilos y el tema?</summary>
        <p class="muted">
          Los tokens viven en <code>src/app.css</code> como variables CSS. El tema claro u oscuro se
          aplica con <code>data-theme</code> en <code>&lt;html&gt;</code> y se guarda en una cookie legible.
        </p>
      </details>
      <details>
        <summary>¿Por qué no hay librería de componentes?</summary>
        <p class="muted">
          Para mantener la plantilla ligera y estable. Los componentes propios usan HTML nativo,
          clases con tokens y Svelte 5, por lo que son fáciles de auditar y personalizar.
        </p>
      </details>
      <details>
        <summary>¿Dónde se documentan los componentes experimentales?</summary>
        <p class="muted">
          En la página <a href="/laboratorio">Laboratorio</a> y en la{" "}
          <a href="/guia">guía de inicio</a>, con sus flags y advertencias.
        </p>
      </details>
    </div>
  </section>
</div>

{#snippet runesTab()}
  <div class="prose">
    <h3>Estado reactivo con runes</h3>
    <p class="muted">
      Los componentes de la plantilla usan <code>$state</code>, <code>$derived</code>,{" "}
      <code>$effect</code> y <code>$props</code>. El store de tareas vive en{" "}
      <code>src/lib/tasks/tasks-store.svelte.ts</code> y se inicializa tras el montaje para no leer{" "}
      <code>localStorage</code> en el servidor.
    </p>
    <pre><code
        >{`let progress = $state(60);
const label = $derived(\`\${progress}%\`);`}</code
      ></pre>
  </div>
{/snippet}

{#snippet snippetsTab()}
  <div class="prose">
    <h3>Contenido reutilizable con snippets</h3>
    <p class="muted">
      Este mismo componente <code>Tabs</code> recibe sus paneles como snippets, una forma de pasar fragmentos
      de interfaz sin acoplar el componente a un dominio concreto.
    </p>
    <pre><code
        >{`{#snippet panel()}
  <p>Contenido del panel</p>
{/snippet}

<Tabs tabs={[{ id: "demo", label: "Demo", content: panel }]} />`}</code
      ></pre>
  </div>
{/snippet}

{#snippet motionTab()}
  <div class="prose">
    <h3>Movimiento con respeto por la accesibilidad</h3>
    <p class="muted">
      El contador usa <code>Spring.of()</code> de <code>svelte/motion</code>. Las transiciones y
      animaciones se desactivan automáticamente con <code>prefers-reduced-motion</code> desde los estilos
      globales.
    </p>
    <pre><code
        >{`import { Spring } from "svelte/motion";

const displayed = Spring.of(() => value, {
  stiffness: 0.18,
  damping: 0.28,
});`}</code
      ></pre>
  </div>
{/snippet}

<ConfirmDialog
  open={dialogOpen}
  title="¿Confirmar acción de ejemplo?"
  description="Este diálogo usa el elemento nativo dialog. Puedes cerrarlo con Escape, con el botón Cancelar o haciendo clic fuera."
  confirmLabel="Confirmar acción"
  onconfirm={confirmDialog}
  oncancel={cancelDialog}
/>

<Toast message={toast} tone={toastTone} ondismiss={() => (toast = "")} />

<style>
  .catalog {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    gap: 1rem;
  }

  .catalog-wide {
    grid-column: 1 / -1;
  }

  .section-head {
    margin-bottom: 1rem;
  }

  .section-head h2 {
    margin-bottom: 0.2rem;
    font-size: 1.25rem;
  }

  .catalog input[type="range"] {
    width: 100%;
    accent-color: var(--accent-strong);
  }

  .dialog-result {
    margin-top: 0.85rem;
  }

  .icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 0.65rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .icon-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.35rem;
    padding: 0.7rem 0.4rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-muted);
    color: var(--text);
  }

  .accordion {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .accordion details {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    padding: 0.85rem 1rem;
  }

  .accordion summary {
    cursor: pointer;
    font-weight: 750;
  }

  .accordion details[open] summary {
    margin-bottom: 0.5rem;
  }
</style>
