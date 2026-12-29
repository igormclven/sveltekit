import { describe, expect, it } from "vitest";
import { mainNavigation } from "../src/lib/navigation.js";
import { absoluteUrl, DEFAULT_SITE_URL, SITE_TITLE } from "../src/lib/site.js";

describe("configuración del sitio", () => {
  it("construye URLs absolutas sin barras duplicadas", () => {
    expect(absoluteUrl("https://ejemplo.com/", "/")).toBe("https://ejemplo.com");
    expect(absoluteUrl("https://ejemplo.com", "/tareas")).toBe("https://ejemplo.com/tareas");
    expect(absoluteUrl("https://ejemplo.com/", "guia")).toBe("https://ejemplo.com/guia");
  });

  it("define la navegación y los valores por defecto", () => {
    expect(mainNavigation.map((item) => item.href)).toEqual([
      "/",
      "/tareas",
      "/componentes",
      "/preferencias",
      "/laboratorio",
      "/guia",
    ]);
    expect(SITE_TITLE).toContain("SvelteKit");
    expect(DEFAULT_SITE_URL).toBe("https://sveltekit-opal-nu.vercel.app");
  });
});
