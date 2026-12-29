import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", name: "inicio" },
  { path: "/tareas", name: "tareas" },
  { path: "/preferencias", name: "preferencias" },
  { path: "/componentes", name: "componentes" },
  { path: "/laboratorio", name: "laboratorio" },
  { path: "/guia", name: "guía" },
  { path: "/no-existe", name: "404" },
];

for (const route of routes) {
  test(`${route.name} no tiene violaciones axe, desbordamiento ni errores de consola`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("404")) {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(route.path, { waitUntil: "networkidle" });
    if (route.path === "/laboratorio") {
      await expect(page.locator(".recommendation")).toBeVisible();
    }
    if (route.path === "/tareas") {
      await expect(page.locator(".task-card")).toHaveCount(5);
    }

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations,
      results.violations
        .map(
          (violation) =>
            `${violation.id}: ${violation.nodes.map((node) => node.target).join(", ")}`,
        )
        .join("\n"),
    ).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test("diálogo abierto y menú móvil sin violaciones axe", async ({ page, isMobile }) => {
  await page.goto("/componentes", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Abrir diálogo de confirmación" }).click();
  await expect(page.getByRole("dialog", { name: "¿Confirmar acción de ejemplo?" })).toBeVisible();
  const dialogResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(dialogResults.violations).toEqual([]);
  await page.keyboard.press("Escape");

  if (isMobile) {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Abrir menú" }).click();
    const menuResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(menuResults.violations).toEqual([]);
  }
});
