import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TabsFixture from "./fixtures/TabsFixture.svelte";

describe("Tabs", () => {
  it("cambia de panel con clic y con teclado", async () => {
    const user = userEvent.setup();
    render(TabsFixture);

    const tabUno = screen.getByRole("tab", { name: "Uno" });
    const tabDos = screen.getByRole("tab", { name: "Dos" });
    const tabTres = screen.getByRole("tab", { name: "Tres" });

    expect(tabUno).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Contenido del panel uno")).toBeVisible();
    expect(screen.queryByText("Contenido del panel dos")).not.toBeInTheDocument();

    await user.click(tabDos);
    expect(tabDos).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Contenido del panel dos")).toBeVisible();

    await user.keyboard("{ArrowRight}");
    expect(tabTres).toHaveAttribute("aria-selected", "true");
    expect(tabTres).toHaveFocus();
    expect(screen.getByText("Contenido del panel tres")).toBeVisible();

    await user.keyboard("{Home}");
    expect(tabUno).toHaveAttribute("aria-selected", "true");
    expect(tabUno).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(tabTres).toHaveAttribute("aria-selected", "true");
    expect(tabTres).toHaveFocus();
  });
});
