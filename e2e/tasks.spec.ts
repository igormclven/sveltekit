import { expect, test } from "@playwright/test";
import { expectNoErrors, localDateKey, trackErrors } from "./helpers.js";

test.describe("Gestor de tareas", () => {
  test("CRUD, filtros, búsqueda, persistencia y eliminación con confirmación", async ({ page }) => {
    const errors = trackErrors(page);
    const today = localDateKey();
    await page.goto("/tareas", { waitUntil: "networkidle" });
    await expect(page.locator(".task-card")).toHaveCount(5);

    const form = page.locator("#formulario-tarea");
    await form.getByLabel("Título", { exact: true }).fill("Tarea nueva E2E");
    await form.getByLabel(/^Notas/).fill("Detalles de la tarea de prueba");
    await form.getByLabel("Prioridad", { exact: true }).selectOption("alta");
    await form.getByLabel("Estado", { exact: true }).selectOption("en-curso");
    await form.locator('input[type="date"]').fill(today);
    await form.getByRole("button", { name: "Añadir tarea" }).click();

    await expect(page.locator(".task-card")).toHaveCount(6);
    let card = page.locator(".task-card", { hasText: "Tarea nueva E2E" });
    await expect(card).toBeVisible();
    await expect(card).toContainText("En curso");
    await expect(card).toContainText("Prioridad alta");
    await expect(card).toContainText("Hoy");
    await expect(page.getByText("Tarea añadida.")).toBeVisible();

    const stored = await page.evaluate((): { version: number; tasks: unknown[] } | null => {
      const raw = window.localStorage.getItem("sveltekit:tasks:v1");
      return raw ? (JSON.parse(raw) as { version: number; tasks: unknown[] }) : null;
    });
    expect(stored?.version).toBe(1);
    expect(stored?.tasks).toHaveLength(6);

    // Edición
    await card.getByRole("button", { name: /Editar tarea:/ }).click();
    await expect(form.getByRole("heading", { name: "Editar tarea" })).toBeVisible();
    await expect(form.getByLabel("Título", { exact: true })).toHaveValue("Tarea nueva E2E");
    await form.getByLabel("Título", { exact: true }).fill("Tarea editada E2E");
    await form.getByLabel("Estado", { exact: true }).selectOption("completada");
    await form.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Tarea actualizada.")).toBeVisible();
    card = page.locator(".task-card", { hasText: "Tarea editada E2E" });
    await expect(card).toContainText("Completada");
    await expect(card.getByRole("checkbox")).toBeChecked();
    await expect(card).toHaveClass(/task-card--completed/);

    // Volver a abrirla desde la casilla
    await card.getByRole("checkbox").click();
    await expect(card).not.toHaveClass(/task-card--completed/);
    await expect(card.getByRole("checkbox")).not.toBeChecked();

    // Filtros y búsqueda sin acentos
    const filters = page.locator(".filters-card");
    await filters.getByLabel("Buscar").fill("zzzz");
    await expect(page.getByText("Sin resultados")).toBeVisible();
    await expect(page.locator(".task-card")).toHaveCount(0);
    await page.locator(".empty-state").getByRole("button", { name: "Limpiar filtros" }).click();
    await expect(page.locator(".task-card")).toHaveCount(6);

    await filters.getByLabel("Buscar").fill("accesibilidad");
    await expect(page.locator(".task-card")).toHaveCount(1);
    await expect(page.locator(".task-card")).toContainText("Revisar la accesibilidad");
    await filters.getByRole("button", { name: "Limpiar filtros" }).click();

    await filters.getByLabel("Estado").selectOption("completada");
    await expect(page.locator(".task-card")).toHaveCount(1);
    await expect(page.locator(".task-card")).toContainText("Revisar la accesibilidad");
    await filters.getByRole("button", { name: "Limpiar filtros" }).click();

    await filters.getByLabel("Prioridad").selectOption("alta");
    await expect(page.locator(".task-card")).toHaveCount(3);
    await filters.getByRole("button", { name: "Limpiar filtros" }).click();

    // Persistencia tras recargar
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator(".task-card")).toHaveCount(6);
    await expect(page.locator(".task-card", { hasText: "Tarea editada E2E" })).toBeVisible();
    await expect(page.getByText("Mostrando 6 de 6 tareas")).toBeVisible();

    // Eliminar con confirmación
    card = page.locator(".task-card", { hasText: "Tarea editada E2E" });
    await card.getByRole("button", { name: /Eliminar tarea:/ }).click();
    const dialog = page.getByRole("dialog", { name: "Eliminar tarea" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toBeHidden();
    await expect(card).toBeVisible();

    await card.getByRole("button", { name: /Eliminar tarea:/ }).click();
    await page
      .getByRole("dialog", { name: "Eliminar tarea" })
      .getByRole("button", { name: "Eliminar tarea" })
      .click();
    await expect(page.locator(".task-card")).toHaveCount(5);
    await expect(page.locator(".task-card", { hasText: "Tarea editada E2E" })).toHaveCount(0);
    await expect(page.getByText("Tarea eliminada.")).toBeVisible();
    expectNoErrors(errors);
  });

  test("validación, restaurar ejemplos, vaciar lista y estado vacío", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/tareas", { waitUntil: "networkidle" });
    await expect(page.locator(".task-card")).toHaveCount(5);

    const form = page.locator("#formulario-tarea");
    await form.getByRole("button", { name: "Añadir tarea" }).click();
    await expect(form.getByText("Escribe un título para la tarea.")).toBeVisible();
    await expect(form.getByRole("alert")).toContainText("Revisa los campos");
    await expect(form.getByLabel("Título", { exact: true })).toBeFocused();
    await expect(page.locator(".task-card")).toHaveCount(5);

    // Restaurar datos de ejemplo
    await page.getByRole("button", { name: "Restaurar ejemplos" }).click();
    const restoreDialog = page.getByRole("dialog", { name: "Restablecer datos de ejemplo" });
    await expect(restoreDialog).toBeVisible();
    await restoreDialog.getByRole("button", { name: "Restaurar ejemplos" }).click();
    await expect(restoreDialog).toBeHidden();
    await expect(page.getByText("Datos de ejemplo restaurados.")).toBeVisible();
    await expect(page.locator(".task-card")).toHaveCount(5);

    // Vaciar lista y recuperar ejemplos desde el estado vacío
    await page.getByRole("button", { name: "Vaciar lista" }).click();
    const clearDialog = page.getByRole("dialog", { name: "Vaciar la lista de tareas" });
    await expect(clearDialog).toBeVisible();
    await clearDialog.getByRole("button", { name: "Vaciar lista" }).click();
    await expect(page.getByText("Aún no hay tareas")).toBeVisible();
    await expect(page.locator(".task-card")).toHaveCount(0);
    await expect(page.getByText("Mostrando 0 de 0 tareas")).toBeVisible();
    const stored = await page.evaluate((): { version: number; tasks: unknown[] } => {
      const raw = window.localStorage.getItem("sveltekit:tasks:v1") ?? "{}";
      return JSON.parse(raw) as { version: number; tasks: unknown[] };
    });
    expect(stored.tasks).toEqual([]);

    await page.getByRole("button", { name: "Cargar tareas de ejemplo" }).click();
    await expect(page.locator(".task-card")).toHaveCount(5);
    expectNoErrors(errors);
  });
});
