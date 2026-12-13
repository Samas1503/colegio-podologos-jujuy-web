import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/(publico)/page";

// Los bloques async de la portada usan la caché del servidor de Next (`use cache`),
// que no existe en Vitest: se reemplazan por placeholders y se prueban en e2e.
vi.mock("@/components/portada/lista-proximas", () => ({
  ListaProximasCapacitaciones: () => <p>Próximas capacitaciones de prueba</p>,
}));
vi.mock("@/components/portada/franja-estadisticas", () => ({
  FranjaEstadisticas: () => <p>Cifras del Colegio de prueba</p>,
  EsqueletoEstadisticas: () => null,
}));

afterEach(cleanup);

/** Puede haber más de un enlace con el mismo nombre (hero, banner, tarjetas). */
function enlacesPorNombre(nombre: string | RegExp) {
  return screen.getAllByRole("link", { name: nombre });
}

describe("portada", () => {
  it("nombra al Colegio en un solo h1 y ofrece las acciones principales", () => {
    render(<Page />);

    const encabezados = screen.getAllByRole("heading", { level: 1 });
    expect(encabezados).toHaveLength(1);
    expect(encabezados[0]).toHaveTextContent("Colegio de Podólogos de la Provincia de Jujuy");

    expect(
      enlacesPorNombre("Verificar una credencial").some((l) =>
        l.getAttribute("href")?.startsWith("/verificar"),
      ),
    ).toBe(true);
    expect(
      enlacesPorNombre("Ver profesionales habilitados").some(
        (l) => l.getAttribute("href") === "/padron",
      ),
    ).toBe(true);
    expect(
      enlacesPorNombre("Ingresar al portal").some((l) => l.getAttribute("href") === "/ingresar"),
    ).toBe(true);
  });

  it("presenta al Colegio, sus funciones y los pasos de verificación", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "El organismo que regula el ejercicio de la podología en Jujuy",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Qué hace el Colegio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Cómo verificar una credencial" }),
    ).toBeInTheDocument();

    // Las seis tarjetas de funciones enlazan a su sección del sitio (o al PDF de requisitos).
    for (const [nombre, destino] of [
      [/Matrícula y legajos/, "/documentos/requisitos-matriculacion-2026.pdf"],
      [/Verificación de credenciales/, "/verificar"],
      [/Padrón público/, "/padron"],
      [/Capacitación/, "/cursos"],
      [/Autoridades/, "/autoridades"],
      [/Legislación/, "/legislacion"],
    ] as const) {
      expect(
        enlacesPorNombre(nombre).some((l) => l.getAttribute("href") === destino),
        `enlace ${nombre} → ${destino}`,
      ).toBe(true);
    }
  });

  it("incluye el banner de verificación, las preguntas frecuentes y los accesos rápidos", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Antes de atenderse, verifique la matrícula",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Preguntas frecuentes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Más sobre el Colegio" }),
    ).toBeInTheDocument();

    for (const [etiqueta, href] of [
      ["Cursos", "/cursos"],
      ["Eventos", "/eventos"],
      ["Autoridades", "/autoridades"],
      ["Legislación", "/legislacion"],
    ] as const) {
      expect(
        screen
          .getAllByRole("link", { name: new RegExp(etiqueta) })
          .some((l) => l.getAttribute("href") === href),
        `acceso ${etiqueta} → ${href}`,
      ).toBe(true);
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
