import { describe, expect, it } from "vitest";
import {
  esRolAsignable,
  hrefUsuarios,
  leerEstadoRegistro,
  rolesDisponiblesParaAsignar,
  rolesRetirables,
} from "@/components/usuarios/dominio";

describe("dominio de usuarios", () => {
  it("lee el estado del registro desde la URL y vuelve a pendiente si es desconocido", () => {
    expect(leerEstadoRegistro("validado")).toBe("validado");
    expect(leerEstadoRegistro("rechazado")).toBe("rechazado");
    expect(leerEstadoRegistro(["validado"])).toBe("validado");
    expect(leerEstadoRegistro("otro")).toBe("pendiente");
    expect(leerEstadoRegistro(undefined)).toBe("pendiente");
  });

  it("arma la URL de cada pestaña sin filtro redundante en pendientes", () => {
    expect(hrefUsuarios("pendiente")).toBe("/panel/usuarios");
    expect(hrefUsuarios("validado")).toBe("/panel/usuarios?estadoRegistro=validado");
  });

  it("limita los roles gestionables para evitar escalamiento", () => {
    expect(esRolAsignable("tesoreria")).toBe(true);
    expect(esRolAsignable("profesional")).toBe(true);
    expect(esRolAsignable("administrador_institucion")).toBe(false);
    expect(esRolAsignable("administrador_plataforma")).toBe(false);
    expect(esRolAsignable("paciente")).toBe(false);
  });

  it("calcula roles que faltan y roles retirables", () => {
    expect(rolesDisponiblesParaAsignar(["secretaria"])).toEqual([
      "presidencia",
      "tesoreria",
      "profesional",
    ]);
    expect(rolesRetirables(["secretaria", "administrador_institucion"])).toEqual(["secretaria"]);
  });
});
