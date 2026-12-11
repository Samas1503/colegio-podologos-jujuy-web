import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CredencialProfesional } from "@/components/credencial/pieza-credencial";
import { SITIO } from "@/config/sitio";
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

describe("CredencialProfesional", () => {
  it("el frente muestra nombre, matrícula destacada, título y fecha de emisión", () => {
    render(
      <CredencialProfesional
        credencial={credencial}
        qrSvg={QR_FICTICIO}
        titulo="Técnico en Podología"
      />,
    );

    const frente = screen.getAllByTestId("pieza-credencial-frente")[0];
    expect(frente).toHaveTextContent("COLEGIO DE PODÓLOGOS");
    expect(frente).toHaveTextContent("CREDENCIAL PROFESIONAL");
    expect(frente).toHaveTextContent(/Profesional matriculado\/a/i);
    expect(frente).toHaveTextContent("Ana Ejemplo");
    expect(frente).toHaveTextContent("Técnico en Podología");
    expect(frente).toHaveTextContent("MATRÍCULA PROVINCIAL N.º");
    expect(frente).toHaveTextContent("MP-0001");
    expect(frente).toHaveTextContent("EMISIÓN 01/02/2026");
  });

  it("el dorso muestra la acreditación, el QR, la firma y el contacto", () => {
    render(<CredencialProfesional credencial={credencial} qrSvg={QR_FICTICIO} />);

    const dorso = screen.getAllByTestId("pieza-credencial-dorso")[0];
    expect(dorso).toHaveTextContent("ACREDITACIÓN PROFESIONAL");
    expect(dorso).toHaveTextContent("Profesional de la Salud Podológica.");
    expect(dorso).toHaveTextContent(
      "Matriculación habilitante para el ejercicio de la Podología en la Provincia de Jujuy, conforme a la Ley 5784/13.",
    );
    expect(dorso).toHaveTextContent("En caso de extravío, comunicarse con el Colegio.");
    expect(dorso).toHaveTextContent("VERIFICACIÓN DE MATRÍCULA");
    expect(dorso).toHaveTextContent(SITIO.firmaCredencial);
    expect(dorso).toHaveTextContent(SITIO.contacto.telefono);
    expect(dorso).toHaveTextContent(SITIO.contacto.email);
    expect(dorso).toHaveTextContent(SITIO.contacto.direccion);
  });

  it("expone el QR como imagen accesible", () => {
    render(<CredencialProfesional credencial={credencial} qrSvg={QR_FICTICIO} />);

    const qr = screen.getAllByRole("img", { name: "Código QR de verificación de matrícula" })[0];
    expect(qr.querySelector("svg")).not.toBeNull();
  });

  it("no imprime datos prohibidos ni el token ni la URL de verificación", () => {
    const { container } = render(
      <CredencialProfesional credencial={credencial} qrSvg={QR_FICTICIO} />,
    );

    const texto = container.textContent ?? "";
    for (const prohibido of ["DNI", "Vence", "Vencimiento", "Activo", "Habilitado"]) {
      expect(texto).not.toContain(prohibido);
    }
    expect(texto).not.toContain("token-opaco");
    expect(texto).not.toContain("ejemplo.invalid");
    expect(texto).not.toContain("verificar/");
  });

  it("usa el placeholder cuando no hay foto y la imagen cuando existe", () => {
    const { rerender } = render(
      <CredencialProfesional credencial={credencial} qrSvg={QR_FICTICIO} fotoUrl={null} />,
    );
    expect(screen.queryByAltText(/Foto de/)).toBeNull();

    rerender(
      <CredencialProfesional
        credencial={credencial}
        qrSvg={QR_FICTICIO}
        fotoUrl="https://ejemplo.invalid/foto.jpg"
      />,
    );
    expect(screen.getAllByAltText("Foto de Ana Ejemplo")[0]).toBeInTheDocument();
  });
});
