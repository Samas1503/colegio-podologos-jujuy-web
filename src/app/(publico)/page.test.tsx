import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/(publico)/page";

// El bloque async de capacitaciones usa la caché del servidor de Next (`use cache`),
// que no existe en Vitest: se reemplaza por un placeholder y se prueba en e2e.
vi.mock("@/components/portada/lista-proximas", () => ({
  ListaProximasCapacitaciones: () => <p>Próximas capacitaciones de prueba</p>,
}));

afterEach(cleanup);

describe("portada", () => {
  it("nombra al Colegio en un solo h1 y ofrece las acciones principales", () => {
    render(<Page />);

    const encabezados = screen.getAllByRole("heading", { level: 1 });
    expect(encabezados).toHaveLength(1);
    expect(encabezados[0]).toHaveTextContent("Colegio de Podólogos de la Provincia de Jujuy");

    expect(screen.getByRole("link", { name: "Verificar una credencial" })).toHaveAttribute(
      "href",
      "/verificar",
    );
    expect(screen.getByRole("link", { name: "Ver profesionales habilitados" })).toHaveAttribute(
      "href",
      "/padron",
    );
    expect(screen.getByRole("link", { name: "Ingresar al portal" })).toHaveAttribute(
      "href",
      "/ingresar",
    );
  });

  it("presenta las secciones informativas y los accesos rápidos", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Qué hace el Colegio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Cómo verificar una credencial" }),
    ).toBeInTheDocument();

    for (const [etiqueta, href] of [
      ["Cursos", "/cursos"],
      ["Eventos", "/eventos"],
      ["Autoridades", "/autoridades"],
      ["Legislación", "/legislacion"],
    ] as const) {
      expect(screen.getByRole("link", { name: new RegExp(etiqueta) })).toHaveAttribute(
        "href",
        href,
      );
    }
  });

  it("incluye la sección de próximas capacitaciones con enlaces a los listados", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Próximas capacitaciones" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todos los cursos" })).toHaveAttribute(
      "href",
      "/cursos",
    );
    expect(screen.getByRole("link", { name: "Ver eventos" })).toHaveAttribute("href", "/eventos");
  });
});
