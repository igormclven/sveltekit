import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TaskCard from "../src/lib/components/TaskCard.svelte";
import type { Task } from "../src/lib/tasks/types.js";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t1",
    title: "Revisar el despliegue",
    notes: "Comprobar la preview de Vercel",
    priority: "alta",
    status: "en-curso",
    dueDate: "2026-12-29",
    createdAt: "2026-12-29T10:00:00.000Z",
    updatedAt: "2026-12-29T10:00:00.000Z",
    completedAt: null,
    ...overrides,
  };
}

describe("TaskCard", () => {
  it("muestra la información de la tarea y dispara sus acciones", async () => {
    const user = userEvent.setup();
    const ontoggle = vi.fn();
    const onedit = vi.fn();
    const ondelete = vi.fn();
    const task = makeTask();
    render(TaskCard, { task, today: "2026-12-29", ontoggle, onedit, ondelete });

    expect(screen.getByRole("heading", { name: "Revisar el despliegue" })).toBeInTheDocument();
    expect(screen.getByText("Comprobar la preview de Vercel")).toBeInTheDocument();
    expect(screen.getByText("En curso")).toBeInTheDocument();
    expect(screen.getByText("Prioridad alta")).toBeInTheDocument();
    expect(screen.getByText("Hoy")).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "Marcar como completada: Revisar el despliegue" }),
    );
    expect(ontoggle).toHaveBeenCalledWith("t1");

    await user.click(screen.getByRole("button", { name: "Editar tarea: Revisar el despliegue" }));
    expect(onedit).toHaveBeenCalledWith(task);

    await user.click(screen.getByRole("button", { name: "Eliminar tarea: Revisar el despliegue" }));
    expect(ondelete).toHaveBeenCalledWith(task);
  });

  it("marca visualmente las tareas completadas", () => {
    const task = makeTask({ status: "completada", completedAt: "2026-12-29T11:00:00.000Z" });
    const { container } = render(TaskCard, {
      task,
      today: "2026-12-29",
      ontoggle: vi.fn(),
      onedit: vi.fn(),
      ondelete: vi.fn(),
    });
    expect(container.querySelector(".task-card--completed")).not.toBeNull();
    expect(
      screen.getByRole("checkbox", { name: "Marcar como pendiente: Revisar el despliegue" }),
    ).toBeChecked();
    expect(screen.getByText(/Completada ·/)).toBeInTheDocument();
  });
});
