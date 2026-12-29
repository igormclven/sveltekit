<script lang="ts">
  import { refreshAll } from "$app/navigation";
  import { applyTheme } from "#lib/preferences/theme.js";
  import {
    PREFERENCES_COOKIE,
    serializePreferences,
    type Preferences,
  } from "#lib/preferences/preferences.js";
  import Icon from "./Icon.svelte";

  interface Props {
    preferences: Preferences;
    compact?: boolean;
  }

  let { preferences, compact = false }: Props = $props();
  let busy = $state(false);

  async function toggleTheme() {
    if (busy || typeof document === "undefined") return;
    busy = true;
    const current = document.documentElement.dataset.theme === "oscuro" ? "oscuro" : "claro";
    const next = current === "oscuro" ? "claro" : "oscuro";
    const updated: Preferences = { ...preferences, theme: next };
    const maxAge = 60 * 60 * 24 * 365;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${PREFERENCES_COOKIE}=${encodeURIComponent(
      serializePreferences(updated),
    )}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
    applyTheme(next);
    try {
      await refreshAll();
    } finally {
      busy = false;
    }
  }
</script>

<button
  type="button"
  class={["btn", "btn--ghost", "btn--icon", "theme-toggle", compact && "btn--sm"]}
  aria-label="Cambiar tema"
  title="Cambiar entre tema claro y oscuro"
  onclick={toggleTheme}
  disabled={busy}
>
  <Icon name={preferences.theme === "oscuro" ? "sun" : "moon"} size={19} />
</button>

<style>
  .theme-toggle {
    border: 1px solid var(--border);
  }
</style>
