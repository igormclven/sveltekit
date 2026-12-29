import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TaskForm from "../src/lib/components/TaskForm.svelte";
import type { Task } from "../src/lib/tasks/types.js";

describe("TaskForm", () => {
  it("valida campos obligatorios y enfoca el título", async () => {
    const user = userEvent.setup();
    const onsubmit = vi.fn();
    render(TaskForm, { onsubmit });

    await user.click(screen.getByRole("button", { name: "Guardar tarea" }));

    expect(onsubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/Revisa los campos/);
    const title = screen.getByLabelText("Título");
    expect(title).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(title).toHaveFocus());
  });

  it("envía una tarea válida con todos sus campos", async () => {
    const user = userEvent.setup();
    const onsubmit = vi.fn();
    render(TaskForm, { onsubmit });

    await user.type(screen.getByLabelText("Título"), "Preparar presentación");
    await user.type(screen.getByLabelText(/Notas/), "Revisar diapositivas");
    await user.selectOptions(screen.getByLabelText("Prioridad"), "alta");
    await user.selectOptions(screen.getByLabelText("Estado"), "en-curso");
    const due = screen.getByLabelText(/Vencimiento/);
    await fireEvent.input(due, { target: { value: "2026-12-31" } });
    await user.click(screen.getByRole("button", { name: "Guardar tarea" }));

    expect(onsubmit).toHaveBeenCalledWith({
      title: "Preparar presentación",
      notes: "Revisar diapositivas",
      priority: "alta",
      status: "en-curso",
      dueDate: "2026-12-31",
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("carga los valores iniciales al editar y permite cancelar", async () => {
    const user = userEvent.setup();
    const onsubmit = vi.fn();
    const oncancel = vi.fn();
    const task: Task = {
      id: "task-1",
      title: "Tarea existente",
      notes: "Notas existentes",
      priority: "baja",
      status: "pendiente",
      dueDate: "2026-12-30",
      createdAt: "2026-12-29T10:00:00.000Z",
      updatedAt: "2026-12-29T10:00:00.000Z",
      completedAt: null,
    };
    render(TaskForm, { initial: task, onsubmit, oncancel, submitLabel: "Guardar cambios" });

    expect(screen.getByLabelText("Título")).toHaveValue("Tarea existente");
    expect(screen.getByLabelText(/Notas/)).toHaveValue("Notas existentes");
    expect(screen.getByLabelText("Prioridad")).toHaveValue("baja");
    expect(screen.getByLabelText(/Vencimiento/)).toHaveValue("2026-12-30");

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(oncancel).toHaveBeenCalledOnce();
  });
});
