import { describe, expect, it } from "vitest";
import { conConsulta, rutasApi } from "@/lib/api/rutas";

describe("rutas de la API", () => {
  it("usa el contrato objetivo", () => {
    expect(rutasApi.sesion).toBe("/v1/auth/me");
    expect(rutasApi.credencial("a/b")).toBe("/v1/profesionales/a%2Fb/credencial");
  });

  it("arma la consulta sin claves vacías", () => {
    expect(
      conConsulta("/v1/profesionales", {
        q: "an a",
        estadoHabilitacion: undefined,
        limite: 50,
        cursor: "",
      }),
    ).toBe("/v1/profesionales?q=an+a&limite=50");
    expect(conConsulta("/v1/x", {})).toBe("/v1/x");
  });
});
