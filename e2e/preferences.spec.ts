import { expect, test } from "@playwright/test";
import { expectNoErrors, trackErrors } from "./helpers.js";

test.describe("Preferencias y cookies", () => {
  test("guarda perfil, tema y objetivo; el layout lo refleja en SSR", async ({ page, request }) => {
    const errors = trackErrors(page);
    await page.goto("/preferencias", { waitUntil: "networkidle" });

    const name = page.getByLabel("Nombre para el saludo");
    const theme = page.getByLabel("Tema", { exact: true });
    const goal = page.getByLabel("Objetivo semanal de tareas");
    await expect(name).toHaveValue("");
    await expect(theme).toHaveValue("sistema");
    await expect(goal).toHaveValue("5");

    await name.fill("Ana");
    await theme.selectOption("oscuro");
    await goal.fill("7");
    await page.getByRole("button", { name: "Guardar preferencias" }).click();
    await expect(page.getByText("Preferencias guardadas")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");
    await expect(page.getByText("Hola, Ana")).toBeVisible();

    const cookies = await page.context().cookies();
    const prefsCookie = cookies.find((cookie) => cookie.name === "sveltekit_prefs");
    expect(prefsCookie).toBeTruthy();
    expect(decodeURIComponent(prefsCookie?.value ?? "")).toContain('"theme":"oscuro"');

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByLabel("Nombre para el saludo")).toHaveValue("Ana");
    await expect(page.getByLabel("Tema", { exact: true })).toHaveValue("oscuro");
    await expect(page.getByLabel("Objetivo semanal de tareas")).toHaveValue("7");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");

    // El HTML del servidor ya sale con el tema de la cookie.
    const htmlWithoutCookie = await (await request.get("/preferencias")).text();
    const htmlWithCookie = await page.request.get("/preferencias");
    expect(htmlWithoutCookie).toContain('data-theme="claro"');
    expect(await htmlWithCookie.text()).toContain('data-theme="oscuro"');

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator(".section-head h2")).toContainText("Ana");
    await expect(page.getByText("Tu objetivo semanal es de 7")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");

    // El botón de la cabecera cambia el tema y actualiza la cookie.
    await page.getByRole("button", { name: "Cambiar tema" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claro");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claro");
    await page.goto("/preferencias", { waitUntil: "networkidle" });
    await expect(page.getByLabel("Tema", { exact: true })).toHaveValue("claro");
    expectNoErrors(errors);
  });

  test("valida en servidor y muestra errores por campo", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/preferencias", { waitUntil: "networkidle" });
    await page.getByLabel("Nombre para el saludo").fill("Luis");
    await page.getByLabel("Objetivo semanal de tareas").fill("0");
    await page.getByRole("button", { name: "Guardar preferencias" }).click();

    await expect(page.getByText("Elige un objetivo entre 1 y 50.")).toBeVisible();
    await expect(page.getByRole("alert")).toContainText("Revisa los campos");
    await expect(page.getByLabel("Nombre para el saludo")).toHaveValue("Luis");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "oscuro");
    const prefsCookie = (await page.context().cookies()).find((c) => c.name === "sveltekit_prefs");
    expect(prefsCookie).toBeUndefined();

    await page.getByLabel("Objetivo semanal de tareas").fill("50");
    await page.getByRole("button", { name: "Guardar preferencias" }).click();
    await expect(page.getByText("Preferencias guardadas")).toBeVisible();
    await expect(page.getByText("Objetivo: 50")).toBeVisible();
    // El navegador registra el 422 de la validación fallida como recurso no OK.
    expect(errors.filter((error) => !error.includes("422"))).toEqual([]);
  });

  test("el formulario funciona sin JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/preferencias");
    await page.getByLabel("Nombre para el saludo").fill("Sin JS");
    await page.getByLabel("Tema", { exact: true }).selectOption("oscuro");
    await page.getByLabel("Objetivo semanal de tareas").fill("4");
    await page.getByRole("button", { name: "Guardar preferencias" }).click();
    await expect(page.getByText("Preferencias guardadas")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");
    await expect(page.getByText("Hola, Sin JS")).toBeVisible();
    await page.goto("/");
    await expect(page.locator(".section-head h2")).toContainText("Sin JS");
    await context.close();
  });
});
