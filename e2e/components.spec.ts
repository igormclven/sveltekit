import { expect, test } from "@playwright/test";
import { expectNoErrors, trackErrors } from "./helpers.js";

test.describe("Catálogo de componentes", () => {
  test("pestañas, contador, formulario, diálogo, toast y acordeón", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/componentes", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Componentes reutilizables");

    // Pestañas con clic y teclado
    const tabUno = page.getByRole("tab", { name: "Runes" });
    const tabDos = page.getByRole("tab", { name: "Snippets" });
    const tabTres = page.getByRole("tab", { name: "Movimiento" });
    await expect(tabUno).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Estado reactivo con runes")).toBeVisible();
    await tabDos.click();
    await expect(tabDos).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Contenido reutilizable con snippets")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(tabTres).toHaveAttribute("aria-selected", "true");
    await expect(tabTres).toBeFocused();
    await expect(page.getByText("Movimiento con respeto por la accesibilidad")).toBeVisible();
    await page.keyboard.press("Home");
    await expect(tabUno).toHaveAttribute("aria-selected", "true");

    // Contador con spring
    await page.getByRole("button", { name: "Sumar uno" }).click();
    await expect(page.getByText("Valor exacto: 1 · rango -10 a 10")).toBeVisible();
    await expect(page.getByLabel("Valor actual del contador")).toHaveText("1", { timeout: 3000 });
    await page.getByRole("button", { name: "Restar uno" }).click();
    await expect(page.getByText("Valor exacto: 0 · rango -10 a 10")).toBeVisible();

    // Formulario de ejemplo
    await page.getByRole("button", { name: "Probar formulario" }).click();
    await expect(page.getByText("Escribe al menos 2 caracteres.")).toBeVisible();
    await page.getByLabel("Nombre", { exact: true }).fill("María");
    await page.getByLabel("Correo electrónico").fill("maria@ejemplo.com");
    await page.getByRole("button", { name: "Probar formulario" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Formulario válido" })).toBeVisible();
    await page.getByRole("button", { name: "Limpiar" }).click();

    // Barra de progreso accesible
    const slider = page.getByLabel(/Valor de la barra/);
    await slider.fill("80");
    await expect(page.getByRole("progressbar", { name: "Progreso de ejemplo" })).toHaveAttribute(
      "aria-valuenow",
      "80",
    );

    // Diálogo nativo
    await page.getByRole("button", { name: "Abrir diálogo de confirmación" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Confirmar acción de ejemplo?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Diálogo cancelado sin cambios.")).toBeVisible();

    await page.getByRole("button", { name: "Abrir diálogo de confirmación" }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Abrir diálogo de confirmación" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmar acción" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Acción confirmada desde el diálogo.")).toBeVisible();
    await expect(page.getByText("Acción confirmada.")).toBeVisible();

    // Toast temporal
    await page.getByRole("button", { name: "Mostrar toast" }).click();
    await expect(page.getByText("Este es un aviso temporal.")).toBeVisible();

    // Acordeón nativo
    const summary = page.getByText("¿Por qué no hay librería de componentes?");
    await summary.click();
    await expect(page.getByText("Para mantener la plantilla ligera y estable.")).toBeVisible();

    // Botón principal interactivo
    await page.getByRole("button", { name: "Acción principal" }).click();
    await expect(page.getByText("Has pulsado el botón 1 vez.")).toBeVisible();
    expectNoErrors(errors);
  });
});
