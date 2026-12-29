import { expect, test } from "@playwright/test";
import { expectNoErrors, trackErrors } from "./helpers.js";

test.describe("Laboratorio experimental", () => {
  test("query, form remoto y command con cookie y single-flight", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/laboratorio", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Remote functions experimentales");
    await expect(page.getByText("Experimental", { exact: true })).toBeVisible();

    // Query remota con await dentro de svelte:boundary
    const recommendation = page.locator(".recommendation");
    await expect(recommendation).toBeVisible();
    await expect(recommendation).toContainText("Recomendación del servidor");
    await expect(recommendation.getByRole("heading", { level: 3 })).toHaveText(
      "Preparar la demo de SvelteKit",
    );
    await expect(recommendation).toContainText("Prioridad alta y vence hoy");

    // Formulario remoto: validación y envío
    await page.getByRole("button", { name: "Enviar sugerencia" }).click();
    await expect(page.getByText("Escribe al menos 3 caracteres.")).toBeVisible();
    await page.getByLabel("Título de la sugerencia").fill("Añadir atajo de teclado");
    await page.getByLabel("Categoría").selectOption("mejora");
    await page.getByLabel(/Detalles/).fill("Abrir el buscador con Ctrl+K");
    await page.getByRole("button", { name: "Enviar sugerencia" }).click();
    const result = page.getByRole("status").filter({ hasText: "Sugerencia recibida" });
    await expect(result).toBeVisible();
    await expect(result).toContainText("Añadir atajo de teclado");
    await expect(result).toContainText("mejora");
    await expect(result).toContainText("Ctrl+K");

    // Command: validación local
    await page.getByLabel("Nota de la revisión").fill("ab");
    await page.getByRole("button", { name: "Sellar revisión" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "entre 3 y 80" })).toBeVisible();
    await expect(page.locator(".revision-card")).toContainText(
      "Aún no has sellado ninguna revisión.",
    );

    // Command: cookie en servidor + refresco single-flight
    await page.getByLabel("Nota de la revisión").fill("Revisión semanal");
    await page.getByRole("button", { name: "Sellar revisión" }).click();
    await expect(page.getByText("Revisión #1 sellada con 4 tareas activas.")).toBeVisible();
    await expect(page.locator(".revision-card")).toContainText("1 revisión sellada");
    await expect(page.locator(".revision-card")).toContainText("Tareas activas: 4");
    await expect(page.locator(".revision-card")).toContainText("«Revisión semanal»");

    const cookie = (await page.context().cookies()).find(
      (item) => item.name === "sveltekit_lab_revision",
    );
    expect(cookie?.httpOnly).toBe(true);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator(".revision-card")).toContainText("1 revisión sellada");
    await page.getByLabel("Nota de la revisión").fill("Segunda revisión");
    await page.getByRole("button", { name: "Sellar revisión" }).click();
    await expect(page.locator(".revision-card")).toContainText("2 revisiones selladas");
    await expect(page.locator(".revision-card")).toContainText("«Segunda revisión»");
    expectNoErrors(errors);
  });
});
