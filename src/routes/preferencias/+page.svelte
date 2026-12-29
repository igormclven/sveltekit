<script lang="ts">
  import { untrack } from "svelte";
  import { enhance } from "$app/forms";
  import Alert from "#lib/components/Alert.svelte";
  import Icon from "#lib/components/Icon.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import {
    isThemePreference,
    THEME_LABELS,
    THEME_VALUES,
    WEEKLY_GOAL_MAX,
    WEEKLY_GOAL_MIN,
    type PreferenceFieldErrors,
    type ThemePreference,
  } from "#lib/preferences/preferences.js";
  import type { PageProps } from "./$types.js";

  let { data, form }: PageProps = $props();

  let name = $state(untrack(() => data.preferences.name));
  let theme = $state<ThemePreference>(untrack(() => data.preferences.theme));
  let weeklyGoal = $state(untrack(() => String(data.preferences.weeklyGoal)));
  let saving = $state(false);

  $effect(() => {
    name = data.preferences.name;
    theme = data.preferences.theme;
    weeklyGoal = String(data.preferences.weeklyGoal);
  });

  $effect(() => {
    const result = form;
    if (result && !result.success) {
      name = result.values.name;
      theme = isThemePreference(result.values.theme) ? result.values.theme : "sistema";
      weeklyGoal = result.values.weeklyGoal;
    }
  });

  const errors = $derived<PreferenceFieldErrors>(form && !form.success ? form.errors : {});
  const hasErrors = $derived(Boolean(errors.name || errors.theme || errors.weeklyGoal));
</script>

<Seo
  title="Preferencias · SvelteKit"
  description="Guarda tu nombre, tema y objetivo semanal en una cookie mediante form actions y SSR en esta plantilla de SvelteKit."
/>

<header class="page-header">
  <p class="eyebrow">
    <Icon name="settings" size={16} />
    Preferencias
  </p>
  <h1>Tu perfil y tema</h1>
  <p class="lead">
    Este formulario usa una <code>form action</code> de SvelteKit y guarda tus preferencias en una cookie.
    El servidor las lee en cada carga para renderizar el saludo y el tema sin parpadeos.
  </p>
</header>

<div class="prefs-layout">
  <section class="card card--pad" aria-labelledby="form-prefs-titulo">
    <h2 id="form-prefs-titulo" class="section-title">Personaliza tu experiencia</h2>
    <p class="muted small">
      Los datos no son sensibles y se guardan solo en este navegador. Puedes cambiarlos cuando
      quieras.
    </p>

    {#if form?.success}
      <Alert tone="success" title="Preferencias guardadas" role="status">
        <p>El servidor ya usa tus nuevos datos para el saludo, el tema y tu objetivo semanal.</p>
      </Alert>
    {:else if hasErrors}
      <Alert tone="danger" title="Revisa los campos" role="alert">
        <p>Hay algún dato que necesita corrección antes de guardar.</p>
      </Alert>
    {/if}

    <form
      method="POST"
      class="prefs-form"
      novalidate
      {@attach enhance(() => {
        saving = true;
        return async ({ update }) => {
          try {
            await update({ reset: false });
          } finally {
            saving = false;
          }
        };
      })}
    >
      <div class="field">
        <label class="field__label" for="pref-nombre">Nombre para el saludo</label>
        <input
          id="pref-nombre"
          class="input"
          name="name"
          type="text"
          maxlength="40"
          autocomplete="given-name"
          placeholder="Ej. María"
          bind:value={name}
          aria-invalid={errors.name ? "true" : undefined}
          aria-describedby={errors.name ? "pref-nombre-error" : "pref-nombre-hint"}
        />
        {#if errors.name}
          <p class="field__error" id="pref-nombre-error">{errors.name}</p>
        {:else}
          <p class="field__hint" id="pref-nombre-hint">Opcional. Aparece en el saludo del panel.</p>
        {/if}
      </div>

      <div class="prefs-grid">
        <div class="field">
          <label class="field__label" for="pref-tema">Tema</label>
          <select
            id="pref-tema"
            class="select"
            name="theme"
            bind:value={theme}
            aria-invalid={errors.theme ? "true" : undefined}
            aria-describedby={errors.theme ? "pref-tema-error" : "pref-tema-hint"}
          >
            {#each THEME_VALUES as value (value)}
              <option {value}>{THEME_LABELS[value]}</option>
            {/each}
          </select>
          {#if errors.theme}
            <p class="field__error" id="pref-tema-error">{errors.theme}</p>
          {:else}
            <p class="field__hint" id="pref-tema-hint">
              «Sistema» sigue la preferencia de tu dispositivo.
            </p>
          {/if}
        </div>

        <div class="field">
          <label class="field__label" for="pref-objetivo">Objetivo semanal de tareas</label>
          <input
            id="pref-objetivo"
            class="input"
            name="weeklyGoal"
            type="number"
            inputmode="numeric"
            min={WEEKLY_GOAL_MIN}
            max={WEEKLY_GOAL_MAX}
            step="1"
            bind:value={weeklyGoal}
            aria-invalid={errors.weeklyGoal ? "true" : undefined}
            aria-describedby={errors.weeklyGoal ? "pref-objetivo-error" : "pref-objetivo-hint"}
          />
          {#if errors.weeklyGoal}
            <p class="field__error" id="pref-objetivo-error">{errors.weeklyGoal}</p>
          {:else}
            <p class="field__hint" id="pref-objetivo-hint">
              Entre {WEEKLY_GOAL_MIN} y {WEEKLY_GOAL_MAX} tareas completadas por semana.
            </p>
          {/if}
        </div>
      </div>

      <div class="prefs-actions">
        <button
          type="submit"
          class="btn btn--primary"
          disabled={saving}
          aria-busy={saving || undefined}
        >
          {#if saving}
            <span class="saving-dot" aria-hidden="true"></span>
            Guardando…
          {:else}
            <Icon name="check" size={18} />
            Guardar preferencias
          {/if}
        </button>
        <a class="btn btn--ghost" href="/">Volver al panel</a>
      </div>
    </form>
  </section>

  <aside class="stack">
    <section class="card card--pad info-card" aria-labelledby="cookie-titulo">
      <h2 id="cookie-titulo" class="section-title">Cómo funciona</h2>
      <ul class="info-list">
        <li>
          <span class="info-icon"><Icon name="settings" size={17} /></span>
          <div>
            <strong>Cookie legible</strong>
            <p class="small muted">
              Se guarda como JSON codificado en la cookie <code>sveltekit_prefs</code>, con
              caducidad de un año.
            </p>
          </div>
        </li>
        <li>
          <span class="info-icon"><Icon name="sun" size={17} /></span>
          <div>
            <strong>Tema sin destello</strong>
            <p class="small muted">
              Un script mínimo en <code>app.html</code> aplica el tema antes del primer pintado y el layout
              lo mantiene sincronizado.
            </p>
          </div>
        </li>
        <li>
          <span class="info-icon"><Icon name="check" size={17} /></span>
          <div>
            <strong>Validación en servidor</strong>
            <p class="small muted">
              La action valida con las mismas reglas que la interfaz y devuelve errores con{" "}
              <code>fail(422)</code>.
            </p>
          </div>
        </li>
      </ul>
    </section>

    <section class="card card--pad preview-card" aria-labelledby="preview-titulo">
      <h2 id="preview-titulo" class="section-title">Vista previa del saludo</h2>
      <p class="preview-greeting">Hola, {name.trim() || "por aquí"} 👋</p>
      <p class="small muted">
        Tema elegido: <strong>{THEME_LABELS[theme]}</strong> · Objetivo:{" "}
        <strong>{weeklyGoal || "—"}</strong> tareas por semana.
      </p>
    </section>
  </aside>
</div>

<style>
  .prefs-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(min(100%, 300px), 0.75fr);
    align-items: start;
    gap: 1.25rem;
  }

  .section-title {
    margin-bottom: 0.25rem;
    font-size: 1.2rem;
  }

  .prefs-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.1rem;
  }

  .prefs-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    gap: 0.9rem;
  }

  .prefs-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    margin-top: 0.25rem;
  }

  .saving-dot {
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    background: currentcolor;
    animation: pulse 1s ease-in-out infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.3;
      transform: scale(0.75);
    }
  }

  .info-list {
    display: flex;
    flex-direction: column;
    gap: 0.95rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }

  .info-list li {
    display: flex;
    gap: 0.65rem;
    align-items: flex-start;
  }

  .info-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent-ink);
    flex: none;
  }

  .info-list p {
    margin: 0.15rem 0 0;
  }

  .preview-greeting {
    margin: 0.7rem 0 0.35rem;
    font-size: 1.25rem;
    font-weight: 800;
  }

  @media (max-width: 860px) {
    .prefs-layout {
      grid-template-columns: 1fr;
    }
  }
</style>
