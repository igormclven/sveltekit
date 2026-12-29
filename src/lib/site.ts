export const SITE_NAME = "SvelteKit";
export const SITE_TAGLINE = "Plantilla full-stack para Vercel";
export const SITE_TITLE = "SvelteKit · Gestor de tareas";
export const SITE_DESCRIPTION =
  "Plantilla base de SvelteKit 3 con Svelte 5, TypeScript y Vercel: gestor de tareas local, preferencias con cookies, catálogo de componentes y guía en español.";
export const DEFAULT_SITE_URL = "https://sveltekit-opal-nu.vercel.app";

export function absoluteUrl(siteUrl: string, pathname: string): string {
  const base = siteUrl.replace(/\/$/, "");
  if (!pathname || pathname === "/") return base;
  return `${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
