import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Counter from "../src/lib/components/Counter.svelte";

describe("Counter", () => {
  it("suma, resta, respeta los límites y se reinicia", async () => {
    const user = userEvent.setup();
    render(Counter);

    const output = screen.getByLabelText("Valor actual del contador");
    expect(output).toHaveTextContent("0");
    expect(screen.getByText("Valor exacto: 0 · rango -10 a 10")).toBeInTheDocument();

    const sumar = screen.getByRole("button", { name: "Sumar uno" });
    const restar = screen.getByRole("button", { name: "Restar uno" });
    await user.click(sumar);
    expect(screen.getByText("Valor exacto: 1 · rango -10 a 10")).toBeInTheDocument();
    await user.click(restar);
    await user.click(restar);
    expect(screen.getByText("Valor exacto: -1 · rango -10 a 10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(screen.getByText("Valor exacto: 0 · rango -10 a 10")).toBeInTheDocument();

    for (let index = 0; index < 12; index += 1) await user.click(sumar);
    expect(screen.getByText("Valor exacto: 10 · rango -10 a 10")).toBeInTheDocument();
    expect(sumar).toBeDisabled();
    expect(restar).toBeEnabled();
  });
});
