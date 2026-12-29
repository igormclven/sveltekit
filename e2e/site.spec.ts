import { expect, test } from "@playwright/test";
import { expectNoErrors, trackErrors } from "./helpers.js";

const BASE = "https://sveltekit-opal-nu.vercel.app";

test.describe("Sitio y navegación", () => {
  test("cadena de documentación, títulos, h1 y canonical", async ({ page }) => {
    const errors = trackErrors(page);
    const routes = [
      { path: "/", title: "SvelteKit · Gestor de tareas", h1: "Organiza tu día con SvelteKit." },
      { path: "/tareas", title: "Tareas · SvelteKit", h1: "Tus tareas" },
      { path: "/preferencias", title: "Preferencias · SvelteKit", h1: "Tu perfil y tema" },
      { path: "/componentes", title: "Componentes · SvelteKit", h1: "Componentes reutilizables" },
      {
        path: "/laboratorio",
        title: "Laboratorio experimental · SvelteKit",
        h1: "Remote functions experimentales",
      },
      { path: "/guia", title: "Guía de inicio · SvelteKit", h1: "Guía de inicio" },
    ];

    for (const route of routes) {
      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(route.h1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        route.path === "/" ? BASE : `${BASE}${route.path}`,
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /.+/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        `${BASE}/og.png`,
      );
    }
    expectNoErrors(errors);
  });

  test("404 personalizada, sitemap, robots y Open Graph", async ({ page }) => {
    const response = await page.goto("/ruta-que-no-existe", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Página no encontrada · SvelteKit");
    await expect(page.locator("h1")).toHaveText("Página no encontrada");
    await expect(page.getByRole("link", { name: "Volver al inicio" })).toBeVisible();

    const sitemapResponse = await page.request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    expect(sitemapResponse.headers()["content-type"]).toContain("application/xml");
    const sitemap = await sitemapResponse.text();
    for (const path of ["/", "/tareas", "/componentes", "/preferencias", "/laboratorio", "/guia"]) {
      expect(sitemap).toContain(path === "/" ? `${BASE}/` : `${BASE}${path}`);
    }

    const robotsResponse = await page.request.get("/robots.txt");
    expect(robotsResponse.status()).toBe(200);
    const robots = await robotsResponse.text();
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain(`Sitemap: ${BASE}/sitemap.xml`);

    const image = await page.request.get("/og.png");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/png");
  });

  test("funciona el enlace de salto y el tema persiste en cookie", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claro");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeVisible();

    await page.getByRole("button", { name: "Cambiar tema" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");

    await page.getByRole("button", { name: "Cambiar tema" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claro");
    expectNoErrors(errors);
  });

  test("menú de navegación móvil accesible", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Solo aplica al proyecto móvil");
    const errors = trackErrors(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const menuButton = page.getByRole("button", { name: "Abrir menú" });
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    await expect(nav).toBeHidden();

    await menuButton.click();
    await expect(nav).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();

    await page.getByRole("button", { name: "Abrir menú" }).click();
    await nav.getByRole("link", { name: "Guía" }).click();
    await expect(page).toHaveURL(/\/guia$/);
    await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeHidden();
    expectNoErrors(errors);
  });

  test("cabecera y navegación de escritorio", async ({ page, isMobile }) => {
    test.skip(isMobile, "Solo aplica al proyecto de escritorio");
    const errors = trackErrors(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    await expect(nav).toBeVisible();
    await expect(page.getByRole("button", { name: "Abrir menú" })).toBeHidden();
    await expect(nav.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
    await nav.getByRole("link", { name: "Tareas" }).click();
    await expect(page).toHaveURL(/\/tareas$/);
    await expect(nav.getByRole("link", { name: "Tareas" })).toHaveAttribute("aria-current", "page");
    expectNoErrors(errors);
  });
});
