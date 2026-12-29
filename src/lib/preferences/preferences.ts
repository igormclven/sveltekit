export const PREFERENCES_COOKIE = "sveltekit_prefs";
export const PREFERENCES_VERSION = 1 as const;

export const THEME_VALUES = ["claro", "oscuro", "sistema"] as const;
export type ThemePreference = (typeof THEME_VALUES)[number];

export interface Preferences {
  version: typeof PREFERENCES_VERSION;
  name: string;
  theme: ThemePreference;
  weeklyGoal: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  version: PREFERENCES_VERSION,
  name: "",
  theme: "sistema",
  weeklyGoal: 5,
};

export const NAME_MAX_LENGTH = 40;
export const WEEKLY_GOAL_MIN = 1;
export const WEEKLY_GOAL_MAX = 50;

export const THEME_LABELS: Record<ThemePreference, string> = {
  claro: "Claro",
  oscuro: "Oscuro",
  sistema: "Sistema",
};

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (THEME_VALUES as readonly string[]).includes(value);
}

/** Acepta valores ya decodificados o una cadena JSON; nunca lanza. */
export function parsePreferences(raw: string | null | undefined): Preferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // Si no venía codificado, probamos con el valor original.
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(decoded);
  } catch {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  }
  if (!parsed || typeof parsed !== "object") return { ...DEFAULT_PREFERENCES };
  const item = parsed as Record<string, unknown>;
  const name = typeof item.name === "string" ? item.name.trim().slice(0, NAME_MAX_LENGTH) : "";
  const theme = isThemePreference(item.theme) ? item.theme : DEFAULT_PREFERENCES.theme;
  const goal =
    typeof item.weeklyGoal === "number" &&
    Number.isInteger(item.weeklyGoal) &&
    item.weeklyGoal >= WEEKLY_GOAL_MIN &&
    item.weeklyGoal <= WEEKLY_GOAL_MAX
      ? item.weeklyGoal
      : DEFAULT_PREFERENCES.weeklyGoal;
  return { version: PREFERENCES_VERSION, name, theme, weeklyGoal: goal };
}

export function serializePreferences(preferences: Preferences): string {
  return JSON.stringify({
    version: PREFERENCES_VERSION,
    name: preferences.name,
    theme: preferences.theme,
    weeklyGoal: preferences.weeklyGoal,
  });
}

export interface PreferenceFieldErrors {
  name?: string;
  theme?: string;
  weeklyGoal?: string;
}

export type PreferenceValidationResult =
  | { valid: true; value: Omit<Preferences, "version"> }
  | { valid: false; errors: PreferenceFieldErrors; values: Record<string, string> };

export function validatePreferencesInput(input: {
  name?: unknown;
  theme?: unknown;
  weeklyGoal?: unknown;
}): PreferenceValidationResult {
  const rawName = typeof input.name === "string" ? input.name.trim() : "";
  const rawTheme = typeof input.theme === "string" ? input.theme : "";
  const rawGoal = typeof input.weeklyGoal === "string" ? input.weeklyGoal.trim() : "";
  const errors: PreferenceFieldErrors = {};

  if (rawName.length > NAME_MAX_LENGTH) {
    errors.name = `El nombre no puede superar los ${NAME_MAX_LENGTH} caracteres.`;
  }
  if (!isThemePreference(rawTheme)) {
    errors.theme = "Selecciona un tema válido.";
  }
  const weeklyGoal = Number(rawGoal);
  if (!rawGoal || !Number.isInteger(weeklyGoal)) {
    errors.weeklyGoal = "El objetivo semanal debe ser un número entero.";
  } else if (weeklyGoal < WEEKLY_GOAL_MIN || weeklyGoal > WEEKLY_GOAL_MAX) {
    errors.weeklyGoal = `Elige un objetivo entre ${WEEKLY_GOAL_MIN} y ${WEEKLY_GOAL_MAX}.`;
  }

  const values = { name: rawName, theme: rawTheme, weeklyGoal: rawGoal };
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, values };
  }

  return {
    valid: true,
    value: {
      name: rawName,
      theme: rawTheme as ThemePreference,
      weeklyGoal,
    },
  };
}
