import { PUBLIC_SITE_URL } from "$app/env/public";
import { PREFERENCES_COOKIE, parsePreferences } from "#lib/preferences/preferences.js";
import type { LayoutServerLoad } from "./$types.js";

export const load: LayoutServerLoad = ({ cookies }) => {
  const raw = cookies.get(PREFERENCES_COOKIE);
  return {
    preferences: parsePreferences(raw),
    siteUrl: PUBLIC_SITE_URL,
  };
};
