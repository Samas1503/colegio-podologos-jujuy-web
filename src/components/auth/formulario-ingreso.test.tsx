import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FormularioIngreso } from "@/components/auth/formulario-ingreso";

afterEach(cleanup);

// La action es del servidor: no se ejecuta en este test de presentación.
vi.mock("@/lib/auth/ingresar", () => ({
  ingresar: async () => null,
}));

describe("formulario de ingreso con credenciales", () => {
  it("pide usuario, DNI o correo con su pista y la contraseña", () => {
    render(<FormularioIngreso volver="/panel/legajos" />);

    const identificador = screen.getByLabelText("Usuario, DNI o correo");
    expect(identificador).toBeRequired();
    expect(identificador).toHaveAttribute("autocomplete", "username");
    expect(screen.getByText(/por ejemplo mpardo/i)).toBeInTheDocument();

    const contrasena = screen.getByLabelText("Contraseña");
    expect(contrasena).toBeRequired();
    expect(contrasena).toHaveAttribute("type", "password");
    expect(contrasena).toHaveAttribute("autocomplete", "current-password");
  });

  it("no muestra el selector de usuarios de prueba", () => {
    render(<FormularioIngreso volver="" />);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByText(/usuario de prueba/i)).not.toBeInTheDocument();
  });

  it("alterna mostrar y ocultar la contraseña", () => {
    render(<FormularioIngreso volver="" />);

    const campo = screen.getByLabelText("Contraseña");
    const alternar = screen.getByRole("button", { name: "Mostrar la contraseña" });
    expect(campo).toHaveAttribute("type", "password");

    fireEvent.click(alternar);
    expect(campo).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Ocultar la contraseña" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Ocultar la contraseña" }));
    expect(campo).toHaveAttribute("type", "password");
  });

  it("tiene el botón Ingresar y el volver oculto", () => {
    const { container } = render(<FormularioIngreso volver="/panel/legajos" />);

    expect(screen.getByRole("button", { name: "Ingresar" })).toBeInTheDocument();
    const volver = container.querySelector<HTMLInputElement>('input[name="volver"]');
    expect(volver?.type).toBe("hidden");
    expect(volver?.value).toBe("/panel/legajos");
  });
});
