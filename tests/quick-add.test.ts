import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import QuickAddForm from "../src/lib/components/QuickAddForm.svelte";

describe("QuickAddForm", () => {
  it("valida el título vacío y añade una tarea limpiando el campo", async () => {
    const user = userEvent.setup();
    const onadd = vi.fn();
    render(QuickAddForm, { onadd });

    await user.click(screen.getByRole("button", { name: "Añadir" }));
    expect(onadd).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/título/i);
    await waitFor(() => expect(screen.getByLabelText("Añadir una tarea rápida")).toHaveFocus());

    const input = screen.getByLabelText("Añadir una tarea rápida");
    await user.type(input, "  Comprar pan  ");
    await user.selectOptions(screen.getByLabelText("Prioridad"), "alta");
    await user.click(screen.getByRole("button", { name: "Añadir" }));

    expect(onadd).toHaveBeenCalledWith({
      title: "Comprar pan",
      notes: "",
      priority: "alta",
      status: "pendiente",
      dueDate: null,
    });
    expect(input).toHaveValue("");
  });
});
