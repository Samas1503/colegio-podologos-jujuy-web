import { beforeEach, describe, expect, it, vi } from "vitest";

const simulados = vi.hoisted(() => ({ listArchivos: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({ listArchivos: simulados.listArchivos }),
}));

const { fotoDeProfesional, fotosDeProfesionales } = await import("@/lib/legajos/fotos");

describe("fotos de profesionales", () => {
  beforeEach(() => simulados.listArchivos.mockReset());

  it("devuelve la foto más nueva de un legajo como URL del proxy", async () => {
    simulados.listArchivos.mockResolvedValue({ datos: [{ id: "a1", entidadId: "p1" }] });
    await expect(fotoDeProfesional("p1")).resolves.toBe("/api/archivos/a1/contenido");
    expect(simulados.listArchivos).toHaveBeenCalledWith({
      contexto: "profesionales/foto",
      entidadId: "p1",
      limite: 1,
    });
  });

  it("sin foto o con error devuelve null", async () => {
    simulados.listArchivos.mockResolvedValueOnce({ datos: [] });
    await expect(fotoDeProfesional("p1")).resolves.toBeNull();
    simulados.listArchivos.mockRejectedValueOnce(new Error("403"));
    await expect(fotoDeProfesional("p1")).resolves.toBeNull();
  });

  it("el mapa conserva solo la primera (más nueva) foto de cada legajo", async () => {
    simulados.listArchivos.mockResolvedValue({
      datos: [
        { id: "nueva", entidadId: "p1" },
        { id: "vieja", entidadId: "p1" },
        { id: "otra", entidadId: "p2" },
        { id: "sin-entidad", entidadId: null },
      ],
    });
    await expect(fotosDeProfesionales()).resolves.toEqual({
      p1: "/api/archivos/nueva/contenido",
      p2: "/api/archivos/otra/contenido",
    });
  });
});
