import type { Handle } from "@sveltejs/kit/hooks";
import { PREFERENCES_COOKIE, parsePreferences } from "#lib/preferences/preferences.js";
import { resolveTheme } from "#lib/preferences/theme.js";

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => {
      // Se lee al transformar el HTML para incluir cookies fijadas por una
      // form action en esta misma petición (por ejemplo, sin JavaScript).
      const preferences = parsePreferences(event.cookies.get(PREFERENCES_COOKIE));
      // En SSR no conocemos prefers-color-scheme: para «sistema» dejamos claro
      // y el script temprano de app.html corrige a oscuro antes del primer pintado.
      const ssrTheme = resolveTheme(preferences.theme, false);
      return html.replace("%sveltekit.theme%", ssrTheme);
    },
  });

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
};
