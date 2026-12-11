import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Pagina, Profesional } from "@/lib/api/tipos";

// `resumenLegajos` usa `apiServidor()`: se simula el listado paginado del backend.
const simulados = vi.hoisted(() => ({
  listProfesionales: vi.fn(),
}));

vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({ listProfesionales: simulados.listProfesionales }),
}));

const { listProfesionales } = simulados;

function profesional(
  n: number,
  estadoHabilitacion: Profesional["estadoHabilitacion"],
): Profesional {
  return {
    id: `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    nombreCompleto: `Profesional ${n}`,
    matricula: `MP-${String(n).padStart(4, "0")}`,
    estadoHabilitacion,
  };
}

function pagina(datos: Profesional[], siguienteCursor: string | null): Pagina<Profesional> {
  return { datos, siguienteCursor };
}

/** Import fresco por prueba: `resumenLegajos` está memoizada con `cache` de React. */
async function resumenFresco() {
  vi.resetModules();
  const { resumenLegajos } = await import("./resumen");
  return resumenLegajos();
}

describe("resumenLegajos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("cuenta los estados de una sola página", async () => {
    listProfesionales.mockResolvedValue(
      pagina(
        [
          profesional(1, "habilitado"),
          profesional(2, "habilitado"),
          profesional(3, "no_habilitado"),
          profesional(4, "pendiente"),
        ],
        null,
      ),
    );

    await expect(resumenFresco()).resolves.toEqual({
      total: 4,
      habilitado: 2,
      no_habilitado: 1,
      pendiente: 1,
      completo: true,
    });
    expect(listProfesionales).toHaveBeenCalledTimes(1);
    expect(listProfesionales).toHaveBeenCalledWith({ limite: 100, cursor: undefined });
  });

  it("recorre varias páginas pasando el cursor", async () => {
    listProfesionales
      .mockResolvedValueOnce(pagina([profesional(1, "habilitado")], "cursor-2"))
      .mockResolvedValueOnce(pagina([profesional(2, "pendiente")], "cursor-3"))
      .mockResolvedValueOnce(pagina([profesional(3, "no_habilitado")], null));

    const resumen = await resumenFresco();

    expect(resumen).toEqual({
      total: 3,
      habilitado: 1,
      no_habilitado: 1,
      pendiente: 1,
      completo: true,
    });
    expect(listProfesionales).toHaveBeenNthCalledWith(1, { limite: 100, cursor: undefined });
    expect(listProfesionales).toHaveBeenNthCalledWith(2, { limite: 100, cursor: "cursor-2" });
    expect(listProfesionales).toHaveBeenNthCalledWith(3, { limite: 100, cursor: "cursor-3" });
  });

  it("una lista vacía devuelve ceros completos", async () => {
    listProfesionales.mockResolvedValue(pagina([], null));

    await expect(resumenFresco()).resolves.toEqual({
      total: 0,
      habilitado: 0,
      no_habilitado: 0,
      pendiente: 0,
      completo: true,
    });
  });

  it("marca incompleto cuando quedan páginas al llegar al tope de 20", async () => {
    listProfesionales.mockImplementation(() =>
      Promise.resolve(pagina([profesional(1, "habilitado")], "siguiente")),
    );

    const resumen = await resumenFresco();

    expect(listProfesionales).toHaveBeenCalledTimes(20);
    expect(resumen.completo).toBe(false);
    expect(resumen.total).toBe(20);
  });

  it("propaga el error de la API: la pantalla decide no mostrar las tarjetas", async () => {
    listProfesionales.mockRejectedValue(new Error("API caída"));

    await expect(resumenFresco()).rejects.toThrow("API caída");
  });
});
