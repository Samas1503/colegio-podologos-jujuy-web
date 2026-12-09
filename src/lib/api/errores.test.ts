import { describe, expect, it } from "vitest";
import { ErrorApi, claseDeError, leerProblema, mensajeDeError } from "@/lib/api/errores";

describe("errores de la API", () => {
  it("lee problem+json", () => {
    expect(
      leerProblema(
        { title: "Conflicto", status: 409, codigo: "MATRICULA_DUPLICADA", requestId: "r" },
        409,
      ),
    ).toMatchObject({ codigo: "MATRICULA_DUPLICADA", requestId: "r", status: 409 });
  });

  it("acepta el formato actual de NestJS", () => {
    expect(
      leerProblema({ statusCode: 400, message: ["a", "b"], error: "Bad Request" }, 400),
    ).toMatchObject({ title: "Bad Request", detail: "a; b", status: 400 });
  });

  it("traduce por código y después por estado, sin mostrar el detail crudo", () => {
    expect(mensajeDeError(new ErrorApi(409, "/x", { codigo: "MATRICULA_DUPLICADA" }), "def")).toBe(
      "Ya existe un legajo con esa matrícula.",
    );
    expect(mensajeDeError(new ErrorApi(429, "/x", { detail: "Too many" }), "def")).toMatch(
      /demasiadas consultas/i,
    );
    expect(mensajeDeError(new ErrorApi(500, "/x", { detail: "boom" }), "def")).toBe("def");
    expect(mensajeDeError(new Error("x"), "def")).toBe("def");
  });

  it("clasifica para elegir el estado de pantalla", () => {
    expect(claseDeError(new ErrorApi(401, "/x"))).toBe("sin-sesion");
    expect(claseDeError(new ErrorApi(403, "/x"))).toBe("sin-permiso");
    expect(claseDeError(new ErrorApi(403, "/x", { codigo: "PROFESIONAL_NO_VINCULADO" }))).toBe(
      "otro",
    );
    expect(claseDeError(new ErrorApi(404, "/x"))).toBe("no-encontrado");
    expect(claseDeError(new ErrorApi(500, "/x"))).toBe("otro");
  });
});
