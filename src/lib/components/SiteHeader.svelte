<script lang="ts">
  import { page } from "$app/state";
  import Logo from "#lib/icons/Logo.svelte";
  import Icon from "./Icon.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";
  import { mainNavigation } from "#lib/navigation.js";
  import type { Preferences } from "#lib/preferences/preferences.js";

  interface Props {
    preferences: Preferences;
  }

  let { preferences }: Props = $props();
  let openPath = $state<string | null>(null);
  const menuOpen = $derived(openPath === page.url.pathname);

  function isActive(href: string): boolean {
    const pathname = page.url.pathname;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  $effect(() => {
    if (!menuOpen) return;
    function onKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") openPath = null;
    }
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  });
</script>

<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="brand" onclick={() => (openPath = null)}>
      <Logo size={34} />
      <span class="brand-text">
        <span class="brand-name">SvelteKit</span>
        <span class="brand-tag">Gestor de tareas</span>
      </span>
    </a>

    <nav id="menu-principal" class={["nav", menuOpen && "open"]} aria-label="Navegación principal">
      <ul class="nav-list">
        {#each mainNavigation as item (item.href)}
          <li>
            <a
              href={item.href}
              class={["nav-link", isActive(item.href) && "active"]}
              aria-current={isActive(item.href) ? "page" : undefined}
              onclick={() => (openPath = null)}
            >
              {item.label}
            </a>
          </li>
        {/each}
      </ul>
    </nav>

    <div class="header-actions">
      <ThemeToggle {preferences} compact />
      <button
        type="button"
        class="btn btn--ghost btn--icon menu-button"
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={menuOpen}
        aria-controls="menu-principal"
        onclick={() => (openPath = menuOpen ? null : page.url.pathname)}
      >
        <Icon name={menuOpen ? "close" : "menu"} size={21} />
      </button>
    </div>
  </div>
</header>

<style>
  .site-header {
    position: sticky;
    top: 0;
    z-index: 50;
    border-bottom: 1px solid var(--border);
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(14px);
  }

  .header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: var(--header-height);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--text);
    text-decoration: none;
    flex: none;
  }

  .brand:hover {
    color: var(--text);
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
  }

  .brand-name {
    font-size: 1.05rem;
    font-weight: 850;
    letter-spacing: -0.03em;
  }

  .brand-tag {
    color: var(--text-muted);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .nav-list {
    display: flex;
    align-items: center;
    gap: 0.15rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    min-height: 2.25rem;
    padding: 0.3rem 0.62rem;
    border-radius: var(--radius-full);
    color: var(--text-muted);
    font-size: 0.85rem;
    font-weight: 650;
    text-decoration: none;
    white-space: nowrap;
    transition:
      color 0.15s ease,
      background 0.15s ease;
  }

  .nav-link:hover {
    background: var(--surface-muted);
    color: var(--text);
  }

  .nav-link.active {
    background: var(--accent-soft);
    color: var(--accent-ink);
    font-weight: 750;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    flex: none;
  }

  .menu-button {
    display: none;
  }

  @media (max-width: 960px) {
    .menu-button {
      display: inline-flex;
    }

    .nav {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      padding: 0.65rem clamp(1rem, 4vw, 2rem) 1rem;
      border-bottom: 1px solid var(--border);
      background: var(--bg-elevated);
      box-shadow: var(--shadow-md);
    }

    .nav.open {
      display: block;
    }

    .nav-list {
      flex-direction: column;
      align-items: stretch;
      gap: 0.15rem;
    }

    .nav-link {
      width: 100%;
      min-height: 2.75rem;
      padding-inline: 0.85rem;
      border-radius: var(--radius-sm);
      font-size: 0.95rem;
    }
  }

  @media (max-width: 420px) {
    .brand-tag {
      display: none;
    }
  }
</style>
