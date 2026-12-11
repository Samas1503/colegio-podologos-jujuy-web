import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FaltanteProfesional, Pagina } from "@/lib/api/tipos";
import { ErrorApi } from "@/lib/api/errores";
import { resumenDocumentacionPendiente } from "./documentacion-pendiente";

// `resumenDocumentacionPendiente` usa `apiServidor()`: se simula el listado paginado.
const simulados = vi.hoisted(() => ({
  listDocumentosFaltantes: vi.fn(),
}));

vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({ listDocumentosFaltantes: simulados.listDocumentosFaltantes }),
}));

const { listDocumentosFaltantes } = simulados;

function faltante(n: number): FaltanteProfesional {
  return {
    profesional: {
      id: `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
      nombreCompleto: `Profesional ${n}`,
      matricula: `MP-${String(n).padStart(4, "0")}`,
    },
    tiposFaltantes: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        codigo: "TITULO",
        nombre: "Copia del título",
      },
    ],
  };
}

function pagina(
  datos: FaltanteProfesional[],
  siguienteCursor: string | null,
): Pagina<FaltanteProfesional> {
  return { datos, siguienteCursor };
}

// `resumenDocumentacionPendiente` está memoizada con `cache` de React: cada prueba
// pide un año distinto para no chocar con resultados ya calculados.
describe("resumenDocumentacionPendiente", () => {
  beforeEach(() => {
    // reset (no solo clear): también descarta implementaciones y Once pendientes.
    vi.resetAllMocks();
  });

  it("cuenta los legajos de una sola página pasando el año pedido", async () => {
    listDocumentosFaltantes.mockResolvedValue(pagina([faltante(1), faltante(2)], null));

    await expect(resumenDocumentacionPendiente(2030)).resolves.toEqual({
      legajos: 2,
      completo: true,
    });
    expect(listDocumentosFaltantes).toHaveBeenCalledTimes(1);
    expect(listDocumentosFaltantes).toHaveBeenCalledWith({
      anio: 2030,
      limite: 100,
      cursor: undefined,
    });
  });

  it("recorre varias páginas pasando el cursor", async () => {
    listDocumentosFaltantes
      .mockResolvedValueOnce(pagina([faltante(1)], "cursor-2"))
      .mockResolvedValueOnce(pagina([faltante(2), faltante(3)], null));

    const resumen = await resumenDocumentacionPendiente(2031);

    expect(resumen).toEqual({ legajos: 3, completo: true });
    expect(listDocumentosFaltantes).toHaveBeenNthCalledWith(1, {
      anio: 2031,
      limite: 100,
      cursor: undefined,
    });
    expect(listDocumentosFaltantes).toHaveBeenNthCalledWith(2, {
      anio: 2031,
      limite: 100,
      cursor: "cursor-2",
    });
  });

  it("marca incompleto cuando quedan páginas al llegar al tope de 20", async () => {
    listDocumentosFaltantes.mockImplementation(() =>
      Promise.resolve(pagina([faltante(1)], "siguiente")),
    );

    const resumen = await resumenDocumentacionPendiente(2032);

    expect(listDocumentosFaltantes).toHaveBeenCalledTimes(20);
    expect(resumen).toEqual({ legajos: 20, completo: false });
  });

  it("reintenta ante 429 y después cuenta normal", async () => {
    listDocumentosFaltantes
      .mockRejectedValueOnce(new ErrorApi(429, "/v1/documentos/faltantes", {}))
      .mockResolvedValueOnce(pagina([faltante(1)], null));

    await expect(resumenDocumentacionPendiente(2033)).resolves.toEqual({
      legajos: 1,
      completo: true,
    });
    expect(listDocumentosFaltantes).toHaveBeenCalledTimes(2);
  });

  it("propaga otros errores de la API sin reintentar", async () => {
    listDocumentosFaltantes.mockRejectedValue(new ErrorApi(500, "/v1/documentos/faltantes", {}));

    await expect(resumenDocumentacionPendiente(2034)).rejects.toThrow();
    expect(listDocumentosFaltantes).toHaveBeenCalledTimes(1);
  });
});
