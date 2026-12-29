import type { ThemePreference } from "./preferences.js";

export type ResolvedTheme = "claro" | "oscuro";

export function resolveTheme(theme: ThemePreference, prefersDark: boolean): ResolvedTheme {
  if (theme === "claro" || theme === "oscuro") return theme;
  return prefersDark ? "oscuro" : "claro";
}

export function applyTheme(theme: ThemePreference): ResolvedTheme {
  if (typeof document === "undefined") return "claro";
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = resolveTheme(theme, prefersDark);
  document.documentElement.dataset.theme = resolved;
  return resolved;
}
