<script lang="ts">
  import "../app.css";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import SiteFooter from "#lib/components/SiteFooter.svelte";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import { applyTheme } from "#lib/preferences/theme.js";
  import { absoluteUrl, SITE_NAME } from "#lib/site.js";
  import { initTaskStore } from "#lib/tasks/tasks-store.svelte.js";
  import type { LayoutProps } from "./$types.js";

  let { data, children }: LayoutProps = $props();

  const canonical = $derived(absoluteUrl(data.siteUrl, page.url.pathname));

  onMount(() => {
    initTaskStore();
  });

  $effect(() => {
    const theme = data.preferences.theme;
    if (typeof document === "undefined") return;
    applyTheme(theme);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme === "sistema") applyTheme(theme);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  });
</script>

<svelte:head>
  <link rel="canonical" href={canonical} />
  <meta property="og:url" content={canonical} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:image" content={absoluteUrl(data.siteUrl, "/og.png")} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="app-shell">
  <a class="skip-link" href="#contenido">Saltar al contenido</a>
  <SiteHeader preferences={data.preferences} />
  <main id="contenido" class="page" tabindex="-1">
    <div class="container">
      {@render children()}
    </div>
  </main>
  <SiteFooter />
</div>

<style>
  .app-shell {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  main:focus {
    outline: none;
  }
</style>
