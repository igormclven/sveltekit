import { fail } from "@sveltejs/kit";
import {
  PREFERENCES_COOKIE,
  PREFERENCES_VERSION,
  parsePreferences,
  serializePreferences,
  validatePreferencesInput,
} from "#lib/preferences/preferences.js";
import type { Actions, PageServerLoad } from "./$types.js";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const load: PageServerLoad = ({ cookies }) => {
  return { preferences: parsePreferences(cookies.get(PREFERENCES_COOKIE)) };
};

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const formData = await request.formData();
    const result = validatePreferencesInput({
      name: formData.get("name"),
      theme: formData.get("theme"),
      weeklyGoal: formData.get("weeklyGoal"),
    });

    if (!result.valid) {
      return fail(422, {
        success: false,
        errors: result.errors,
        values: result.values,
      });
    }

    const preferences = { version: PREFERENCES_VERSION, ...result.value };
    cookies.set(PREFERENCES_COOKIE, serializePreferences(preferences), {
      path: "/",
      maxAge: COOKIE_MAX_AGE,
      sameSite: "lax",
      httpOnly: false,
    });

    return {
      success: true,
      errors: {},
      values: {
        name: preferences.name,
        theme: preferences.theme,
        weeklyGoal: String(preferences.weeklyGoal),
      },
    };
  },
};
