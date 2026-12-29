import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FormDemo from "../src/lib/components/FormDemo.svelte";

describe("FormDemo", () => {
  it("muestra errores accesibles y luego confirma un envío válido", async () => {
    const user = userEvent.setup();
    render(FormDemo);

    await user.click(screen.getByRole("button", { name: "Probar formulario" }));
    expect(screen.getByText("Escribe al menos 2 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("Escribe un correo válido.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveFocus());

    await user.type(screen.getByLabelText("Nombre"), "María");
    await user.type(screen.getByLabelText("Correo electrónico"), "maria@ejemplo.com");
    await user.selectOptions(screen.getByLabelText("Plan"), "equipo");
    await user.click(screen.getByLabelText("Quiero recibir novedades"));
    await user.click(screen.getByRole("button", { name: "Probar formulario" }));

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Formulario válido");
    expect(status).toHaveTextContent("María");
    expect(status).toHaveTextContent("maria@ejemplo.com");
    expect(status).toHaveTextContent("equipo");
    expect(status).not.toHaveTextContent("novedades");

    await user.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });
});
