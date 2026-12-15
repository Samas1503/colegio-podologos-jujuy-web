import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Estadisticas } from "@/lib/api/tipos";
import { TableroEstadisticas } from "./tablero-estadisticas";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const base: Estadisticas = {
  generadoEn: "2026-12-11T15:00:00.000Z",
  anio: 2026,
  legajos: {
    total: 61,
    porEstado: { habilitado: 31, noHabilitado: 15, pendiente: 15 },
    altasPorAnio: [{ anio: 2020, cantidad: 61 }],
    porLocalidad: [{ localidad: "San Salvador de Jujuy", cantidad: 40 }],
    especialidades: [{ especialidad: "Pie diabético", cantidad: 12 }],
    sinFechaAlta: 2,
  },
  credenciales: {
    habilitados: 31,
    conCredencialVigente: 20,
    sinCredencialVigente: 11,
    emitidasPorMes: [{ mes: "2026-12", cantidad: 3 }],
  },
  documentacion: {
    anio: 2026,
    legajosConFaltantes: 40,
    legajosCompletos: 21,
    faltantesPorTipo: [
      { tipoDocumentoId: "t1", codigo: "TITULO", nombre: "Copia del título", cantidad: 40 },
    ],
  },
  contenidos: {
    porTipo: {
      curso: { publicados: 2, borradores: 0 },
      evento: { publicados: 1, borradores: 0 },
      autoridad: { publicados: 1, borradores: 0 },
      legislacion: { publicados: 3, borradores: 0 },
    },
    proximos: 3,
    actividadesPorMes: [{ mes: "2026-12", cursos: 2, eventos: 1 }],
  },
  usuarios: { total: 9, porEstado: { pendiente: 3, validado: 6 }, porRol: {} },
  actividad: {
    porDia: [
      { dia: "2026-12-10", cantidad: 2 },
      { dia: "2026-12-11", cantidad: 1 },
    ],
    recientes: [
      {
        id: "70000000-0000-4000-8000-000000000001",
        ocurridoEn: "2026-12-11T13:00:00.000Z",
        accion: "credencial.emitir",
        recursoTipo: "credencial",
        recursoId: "30000000-0000-4000-8000-000000000099",
        actorRoles: ["secretaria"],
      },
    ],
  },
};

describe("TableroEstadisticas", () => {
  it("con todos los bloques muestra indicadores y cada sección", () => {
    render(<TableroEstadisticas estadisticas={base} />);

    for (const titulo of [
      "Estado de la matrícula",
      "Documentación faltante por tipo",
      "Altas por año",
      "Localidades",
      "Credenciales",
      "Actividades por mes",
      "Usuarios de la institución",
      "Actividad de los últimos 30 días",
    ]) {
      expect(screen.getByRole("heading", { name: titulo })).toBeInTheDocument();
    }

    const indicadores = screen.getByRole("list", { name: "Indicadores principales" });
    expect(within(indicadores).getByRole("link", { name: /Matriculados/ })).toHaveAttribute(
      "href",
      "/panel/legajos",
    );
    expect(
      within(indicadores).getByRole("link", { name: /documentación pendiente/i }),
    ).toHaveAttribute("href", "/panel/legajos?vista=documentacion&anio=2026");
    expect(within(indicadores).getByText(/51 % del total/)).toBeInTheDocument();

    // Usuarios: los pendientes se destacan; el detalle enlaza a la gestión.
    expect(screen.getByText(/registros pendientes de validar/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Gestionar usuarios" })).toHaveAttribute(
      "href",
      "/panel/usuarios",
    );

    // Actividad: la acción se muestra tal cual; nunca el id del recurso.
    expect(screen.getByText("credencial.emitir")).toBeInTheDocument();
    expect(screen.queryByText(/30000000-0000-4000-8000-000000000099/)).not.toBeInTheDocument();
  });

  it("solo refleja los bloques presentes (sin legajos ni actividad)", () => {
    render(
      <TableroEstadisticas
        estadisticas={{
          ...base,
          legajos: null,
          credenciales: null,
          documentacion: null,
          contenidos: null,
        }}
      />,
    );
    expect(screen.queryByRole("heading", { name: "Estado de la matrícula" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Credenciales" })).toBeNull();
    expect(screen.queryByText(/Matriculados/)).toBeNull();
    expect(screen.getByRole("heading", { name: "Usuarios de la institución" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Actividad de los últimos 30 días" }),
    ).toBeInTheDocument();
  });

  it("bloque presente pero sin filas muestra un mensaje en vez de gráfico vacío", () => {
    render(
      <TableroEstadisticas
        estadisticas={{
          ...base,
          credenciales: null,
          documentacion: null,
          contenidos: null,
          usuarios: null,
          actividad: null,
          legajos: { ...base.legajos!, porLocalidad: [] },
        }}
      />,
    );
    // RN-3.22: el tablero ya no tiene sección de especialidades hasta la etapa 9.
    expect(screen.queryByText(/especialidades registradas/i)).not.toBeInTheDocument();
    expect(
      screen.getByText("Todavía no hay localidades de atención registradas."),
    ).toBeInTheDocument();
  });

  it("sin ningún bloque muestra un aviso amable", () => {
    render(
      <TableroEstadisticas
        estadisticas={{
          ...base,
          legajos: null,
          credenciales: null,
          documentacion: null,
          contenidos: null,
          usuarios: null,
          actividad: null,
        }}
      />,
    );
    expect(
      screen.getByText("Todavía no hay estadísticas disponibles para su cuenta."),
    ).toBeInTheDocument();
  });
});
