import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PiezaCredencial } from "@/components/credencial/pieza-credencial";
import type { CredencialDetalle } from "@/lib/api/tipos";

afterEach(cleanup);

const credencial: CredencialDetalle = {
  id: "60000000-0000-4000-8000-000000000001",
  nombreCompleto: "Ana Ejemplo",
  matricula: "MP-0001",
  emitidaEn: "2026-02-01T13:00:00.000Z",
  urlVerificacion: "https://ejemplo.invalid/verificar/token-opaco-de-prueba-00000000001",
  fotoUrl: null,
};

const QR_FICTICIO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0z"/></svg>';

describe("PiezaCredencial", () => {
  it("muestra el nombre, la matrícula destacada y la fecha de emisión", () => {
    render(<PiezaCredencial credencial={credencial} qrSvg={QR_FICTICIO} />);

    expect(screen.getByText("Ana Ejemplo")).toBeInTheDocument();
    expect(screen.getByText("MP-0001")).toBeInTheDocument();
    expect(screen.getByText(/Emitida el 01\/02\/2026/)).toBeInTheDocument();
    expect(screen.getByText("Colegio de Podólogos de la Provincia de Jujuy")).toBeInTheDocument();
    expect(screen.getByText("Verificación de matrícula")).toBeInTheDocument();
  });

  it("expone el QR como imagen accesible", () => {
    render(<PiezaCredencial credencial={credencial} qrSvg={QR_FICTICIO} />);

    const qr = screen.getByRole("img", { name: "Código QR de verificación de matrícula" });
    expect(qr.querySelector("svg")).not.toBeNull();
  });

  it("no imprime datos prohibidos ni el token ni la URL de verificación", () => {
    const { container } = render(<PiezaCredencial credencial={credencial} qrSvg={QR_FICTICIO} />);

    const texto = container.textContent ?? "";
    for (const prohibido of ["DNI", "Vence", "Vencimiento", "Activo", "Habilitado"]) {
      expect(texto).not.toContain(prohibido);
    }
    expect(texto).not.toContain("token-opaco");
    expect(texto).not.toContain("ejemplo.invalid");
    expect(texto).not.toContain("verificar/");
  });

  it("no reserva hueco de foto cuando fotoUrl es null y sí cuando existe", () => {
    const { rerender } = render(<PiezaCredencial credencial={credencial} qrSvg={QR_FICTICIO} />);
    expect(screen.queryByAltText(/Foto de/)).toBeNull();

    rerender(
      <PiezaCredencial
        credencial={{ ...credencial, fotoUrl: "https://ejemplo.invalid/foto.jpg" }}
        qrSvg={QR_FICTICIO}
      />,
    );
    expect(screen.getByAltText("Foto de Ana Ejemplo")).toBeInTheDocument();
  });
});
