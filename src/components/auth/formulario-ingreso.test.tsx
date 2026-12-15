import { USUARIOS_DEV } from "@/lib/api/tipos";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FormularioIngreso } from "@/components/auth/formulario-ingreso";

afterEach(cleanup);

// La action es del servidor: no se ejecuta en este test de presentación.
vi.mock("@/lib/auth/ingresar", () => ({
  ingresar: async () => null,
}));

describe("formulario de ingreso (modo desarrollo)", () => {
  it("ofrece un radio por cada usuario de prueba con su etiqueta humana", () => {
    render(<FormularioIngreso volver="/panel/legajos" />);

    const etiquetasEsperadas = [
      "Presidencia",
      "Secretaría",
      "Tesorería",
      "Profesional matriculado",
      "Profesional sin legajo vinculado",
      "Paciente (sin acceso al portal)",
      "Administración de la institución",
    ];

    expect(screen.getByRole("group", { name: "Usuario de prueba" })).toBeInTheDocument();
    for (const etiqueta of etiquetasEsperadas) {
      expect(screen.getByRole("radio", { name: etiqueta })).toBeInTheDocument();
    }
    // Las etiquetas renderizadas son exactamente las esperadas: solo usuarios de esta institución.
    expect(
      screen.getAllByRole("radio").map((radio) => radio.closest("label")?.textContent),
    ).toEqual(etiquetasEsperadas);
    expect(screen.getAllByRole("radio")).toHaveLength(USUARIOS_DEV.length);
  });

  it("no muestra el campo de clave por defecto", () => {
    render(<FormularioIngreso volver="" />);
    expect(screen.queryByLabelText("Clave del entorno")).not.toBeInTheDocument();
  });

  it("con pedirClave muestra el campo de clave obligatorio", () => {
    render(<FormularioIngreso volver="" pedirClave />);
    const campo = screen.getByLabelText("Clave del entorno");
    expect(campo).toBeInTheDocument();
    expect(campo).toBeRequired();
    expect(campo).toHaveAttribute("type", "password");
  });

  it("tiene el botón Ingresar y el volver oculto", () => {
    const { container } = render(<FormularioIngreso volver="/panel/legajos" />);

    expect(
      screen.getByRole("button", { name: "Entrar con usuario de prueba" }),
    ).toBeInTheDocument();
    const volver = container.querySelector<HTMLInputElement>('input[name="volver"]');
    expect(volver?.type).toBe("hidden");
    expect(volver?.value).toBe("/panel/legajos");
  });
});
