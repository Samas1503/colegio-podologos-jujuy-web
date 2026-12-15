import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Users } from "lucide-react";
import { formatearNumero, porcentaje, proporcion, trazadoSuave } from "./formato";
import { GraficoArea } from "./grafico-area";
import { GraficoBarras } from "./grafico-barras";
import { GraficoBarrasHorizontales } from "./grafico-barras-horizontales";
import { GraficoDona } from "./grafico-dona";
import { TarjetaIndicador } from "./tarjeta-indicador";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe("formato de gráficos", () => {
  it("formatea cifras y porcentajes sin dividir por cero", () => {
    expect(formatearNumero(1234)).toBe("1.234");
    expect(porcentaje(18, 30)).toBe(60);
    expect(porcentaje(3, 0)).toBe(0);
    expect(proporcion(5, 10)).toBe(0.5);
    expect(proporcion(5, 0)).toBe(0);
    expect(proporcion(20, 10)).toBe(1);
  });

  it("arma un trazado suave que pasa por los extremos", () => {
    const d = trazadoSuave([
      [0, 10],
      [50, 0],
      [100, 20],
    ]);
    expect(d.startsWith("M0,10")).toBe(true);
    expect(d.endsWith("100,20")).toBe(true);
    expect(trazadoSuave([])).toBe("");
    expect(trazadoSuave([[5, 5]])).toBe("M4,5 L6,5");
    const acotado = trazadoSuave(
      [
        [0, 0],
        [10, 100],
        [20, 100],
        [30, 0],
      ],
      [0, 100],
    );
    const controlesY = [...acotado.matchAll(/C[\d.]+,([\d.-]+) [\d.]+,([\d.-]+)/g)].flatMap((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    expect(Math.max(...controlesY)).toBeLessThanOrEqual(100);
  });
});

describe("gráficos", () => {
  it("la dona lista cada segmento con su cifra y porcentaje", () => {
    render(
      <GraficoDona
        etiquetaLeyenda="Estado de la matrícula"
        centro={{ valor: "60 %", etiqueta: "habilitados" }}
        segmentos={[
          { etiqueta: "Habilitados", valor: 18, color: "var(--exito)" },
          { etiqueta: "Pendientes", valor: 6, color: "var(--grafico-4)" },
          { etiqueta: "No habilitados", valor: 6, color: "var(--grafico-3)" },
        ]}
      />,
    );
    const leyenda = screen.getByRole("list", { name: "Estado de la matrícula" });
    const items = within(leyenda).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Habilitados1860 %");
    expect(items[2]).toHaveTextContent("No habilitados620 %");
  });

  it("las barras muestran valor y etiqueta completa para lectores", () => {
    render(
      <GraficoBarras
        etiqueta="Altas por año"
        datos={[
          { etiqueta: "Año 2024", etiquetaCorta: "24", valor: 3 },
          { etiqueta: "Año 2025", etiquetaCorta: "25", valor: 0 },
        ]}
      />,
    );
    const items = within(screen.getByRole("list", { name: "Altas por año" })).getAllByRole(
      "listitem",
    );
    expect(items[0]).toHaveTextContent("3");
    expect(items[0]).toHaveTextContent("Año 2024");
    expect(items[1]).toHaveTextContent("0");
  });

  it("las barras horizontales agregan el porcentaje sobre el total", () => {
    render(
      <GraficoBarrasHorizontales
        etiqueta="Especialidades"
        total={18}
        filas={[
          { etiqueta: "Podología general", valor: 18 },
          { etiqueta: "Podología deportiva", valor: 6 },
        ]}
      />,
    );
    const items = within(screen.getByRole("list", { name: "Especialidades" })).getAllByRole(
      "listitem",
    );
    expect(items[1]).toHaveTextContent("Podología deportiva633 %");
  });

  it("el área trae una tabla equivalente con todos los puntos", () => {
    render(
      <GraficoArea
        titulo="Actividad de los últimos días"
        etiquetas={["1 de diciembre", "2 de diciembre"]}
        series={[{ nombre: "Movimientos", color: "var(--grafico-1)", valores: [2, 5] }]}
      />,
    );
    const tabla = screen.getByRole("table", { name: "Actividad de los últimos días" });
    expect(within(tabla).getAllByRole("row")).toHaveLength(3);
    expect(within(tabla).getByRole("rowheader", { name: "2 de diciembre" })).toBeInTheDocument();
    expect(within(tabla).getByRole("cell", { name: "5" })).toBeInTheDocument();
  });

  it("el indicador con enlace se lee como cifra y etiqueta", () => {
    render(
      <TarjetaIndicador
        etiqueta="Matriculados"
        valor={1234}
        detalle="18 habilitados"
        icono={Users}
        acento={1}
        href="/panel/legajos"
      />,
    );
    const enlace = screen.getByRole("link");
    expect(enlace).toHaveAttribute("href", "/panel/legajos");
    expect(enlace).toHaveTextContent("1.234Matriculados18 habilitados");
    // El ícono viaja en un chip del acento del tema (suave + texto), no en una tarjeta degradada.
    const chip = enlace.querySelector(".bg-acento-1-suave");
    expect(chip).not.toBeNull();
    expect(chip?.className).toContain("text-acento-1-texto");
  });
});
