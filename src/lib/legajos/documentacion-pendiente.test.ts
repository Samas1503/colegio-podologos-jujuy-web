import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Pagina, ProfesionalDocumentacionPendiente } from "@/lib/api/tipos";
import { ErrorApi } from "@/lib/api/errores";
import { resumenDocumentacionPendiente } from "./documentacion-pendiente";

// `resumenDocumentacionPendiente` usa `apiServidor()`: se simula el listado paginado.
const simulados = vi.hoisted(() => ({
  listPanelDocumentacionFaltante: vi.fn(),
}));

vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({
    listPanelDocumentacionFaltante: simulados.listPanelDocumentacionFaltante,
  }),
}));

const { listPanelDocumentacionFaltante } = simulados;

function faltante(n: number): ProfesionalDocumentacionPendiente {
  return {
    profesional: {
      id: `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
      nombreCompleto: `Profesional ${n}`,
      matricula: `MP-${String(n).padStart(4, "0")}`,
      estadoHabilitacion: "habilitado" as const,
    },
    sinPresentar: 1,
    enRevision: 0,
    observados: 0,
    rechazados: 0,
    tiposPendientes: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        codigo: "TITULO",
        nombre: "Copia del título",
        situacion: "sin_presentar",
      },
    ],
  };
}

function pagina(
  datos: ProfesionalDocumentacionPendiente[],
  siguienteCursor: string | null,
): Pagina<ProfesionalDocumentacionPendiente> {
  return { datos, siguienteCursor };
}

// `resumenDocumentacionPendiente` está memoizada con `cache` de React: cada prueba
// pide un año distinto para no chocar con resultados ya calculados.
describe("resumenDocumentacionPendiente", () => {
  beforeEach(() => {
    // reset (no solo clear): también descarta implementaciones y Once pendientes.
    vi.resetAllMocks();
  });

  it("cuenta los legajos de una sola página", async () => {
    listPanelDocumentacionFaltante.mockResolvedValue(pagina([faltante(1), faltante(2)], null));

    await expect(resumenDocumentacionPendiente(2030)).resolves.toEqual({
      legajos: 2,
      completo: true,
    });
    expect(listPanelDocumentacionFaltante).toHaveBeenCalledTimes(1);
    expect(listPanelDocumentacionFaltante).toHaveBeenCalledWith({
      limite: 100,
      cursor: undefined,
    });
  });

  it("recorre varias páginas pasando el cursor", async () => {
    listPanelDocumentacionFaltante
      .mockResolvedValueOnce(pagina([faltante(1)], "cursor-2"))
      .mockResolvedValueOnce(pagina([faltante(2), faltante(3)], null));

    const resumen = await resumenDocumentacionPendiente(2031);

    expect(resumen).toEqual({ legajos: 3, completo: true });
    expect(listPanelDocumentacionFaltante).toHaveBeenNthCalledWith(2, {
      limite: 100,
      cursor: "cursor-2",
    });
  });

  it("marca incompleto cuando quedan páginas al llegar al tope de 20", async () => {
    listPanelDocumentacionFaltante.mockImplementation(() =>
      Promise.resolve(pagina([faltante(1)], "siguiente")),
    );

    const resumen = await resumenDocumentacionPendiente(2032);

    expect(listPanelDocumentacionFaltante).toHaveBeenCalledTimes(20);
    expect(resumen).toEqual({ legajos: 20, completo: false });
  });

  it("reintenta ante 429 y después cuenta normal", async () => {
    listPanelDocumentacionFaltante
      .mockRejectedValueOnce(new ErrorApi(429, "/v1/panel/documentacion-faltante", {}))
      .mockResolvedValueOnce(pagina([faltante(1)], null));

    await expect(resumenDocumentacionPendiente(2033)).resolves.toEqual({
      legajos: 1,
      completo: true,
    });
    expect(listPanelDocumentacionFaltante).toHaveBeenCalledTimes(2);
  });

  it("propaga otros errores de la API sin reintentar", async () => {
    listPanelDocumentacionFaltante.mockRejectedValue(
      new ErrorApi(500, "/v1/panel/documentacion-faltante", {}),
    );

    await expect(resumenDocumentacionPendiente(2034)).rejects.toThrow();
    expect(listPanelDocumentacionFaltante).toHaveBeenCalledTimes(1);
  });
});
