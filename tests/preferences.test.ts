import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFERENCES,
  parsePreferences,
  PREFERENCES_COOKIE,
  serializePreferences,
  validatePreferencesInput,
} from "../src/lib/preferences/preferences.js";
import { applyTheme, resolveTheme } from "../src/lib/preferences/theme.js";

describe("preferencias", () => {
  it("exporta la cookie y los valores por defecto esperados", () => {
    expect(PREFERENCES_COOKIE).toBe("sveltekit_prefs");
    expect(DEFAULT_PREFERENCES).toEqual({
      version: 1,
      name: "",
      theme: "sistema",
      weeklyGoal: 5,
    });
  });

  it("parsea valores válidos codificados o sin codificar", () => {
    const raw = serializePreferences({
      version: 1,
      name: "Ana",
      theme: "oscuro",
      weeklyGoal: 8,
    });
    expect(parsePreferences(raw)).toEqual({
      version: 1,
      name: "Ana",
      theme: "oscuro",
      weeklyGoal: 8,
    });
    expect(parsePreferences(encodeURIComponent(raw)).name).toBe("Ana");
  });

  it("cae en valores por defecto o sanea campos inválidos", () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("%%%")).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("{no-json")).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences(JSON.stringify({ name: 42, theme: "neón", weeklyGoal: 999 }))).toEqual(
      DEFAULT_PREFERENCES,
    );
    const longName = parsePreferences(
      JSON.stringify({ name: "x".repeat(80), theme: "claro", weeklyGoal: 10 }),
    );
    expect(longName.name).toHaveLength(40);
    expect(longName.theme).toBe("claro");
    expect(longName.weeklyGoal).toBe(10);
  });

  it("valida el formulario de preferencias", () => {
    const ok = validatePreferencesInput({
      name: "  María  ",
      theme: "oscuro",
      weeklyGoal: "7",
    });
    expect(ok).toEqual({
      valid: true,
      value: { name: "María", theme: "oscuro", weeklyGoal: 7 },
    });

    const bad = validatePreferencesInput({
      name: "x".repeat(41),
      theme: "neon",
      weeklyGoal: "0",
    });
    expect(bad.valid).toBe(false);
    if (!bad.valid) {
      expect(bad.errors.name).toMatch(/40/);
      expect(bad.errors.theme).toBeDefined();
      expect(bad.errors.weeklyGoal).toMatch(/1 y 50/);
    }

    const decimal = validatePreferencesInput({ name: "", theme: "sistema", weeklyGoal: "3.5" });
    expect(decimal.valid).toBe(false);
    const empty = validatePreferencesInput({ name: "", theme: "sistema", weeklyGoal: "" });
    expect(empty.valid).toBe(false);
  });

  it("resuelve el tema sistema según la preferencia del dispositivo", () => {
    expect(resolveTheme("claro", true)).toBe("claro");
    expect(resolveTheme("oscuro", false)).toBe("oscuro");
    expect(resolveTheme("sistema", true)).toBe("oscuro");
    expect(resolveTheme("sistema", false)).toBe("claro");
    expect(applyTheme("claro")).toBe("claro");
  });
});
