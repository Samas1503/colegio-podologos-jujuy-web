import { describe, expect, it } from "vitest";
import { hrefPadron, leerFiltrosPadron } from "./filtros";

describe("leerFiltrosPadron", () => {
  it("sin parámetros devuelve un objeto vacío", () => {
    expect(leerFiltrosPadron({})).toEqual({});
  });

  it("lee q recortado cuando tiene entre 2 y 50 caracteres", () => {
    expect(leerFiltrosPadron({ q: "  ana  " })).toEqual({ q: "ana" });
  });

  it("q de un carácter no se envía y avisa el mínimo", () => {
    expect(leerFiltrosPadron({ q: "a" })).toEqual({
      errorQ: "Escriba al menos 2 caracteres.",
    });
  });

  it("q de más de 50 caracteres no se envía y avisa el máximo", () => {
    expect(leerFiltrosPadron({ q: "a".repeat(51) })).toEqual({
      errorQ: "Use 50 caracteres o menos.",
    });
  });

  it("q vacío o solo espacios no genera filtro ni error", () => {
    expect(leerFiltrosPadron({ q: "" })).toEqual({});
    expect(leerFiltrosPadron({ q: "   " })).toEqual({});
  });

  it("toma el primer valor cuando q viene repetido", () => {
    expect(leerFiltrosPadron({ q: ["ana", "otro"] })).toEqual({ q: "ana" });
  });

  it("lee una matrícula exacta válida recortada", () => {
    expect(leerFiltrosPadron({ matricula: "  MP-0001  " })).toEqual({ matricula: "MP-0001" });
  });

  it("acepta punto, barra y guion en la matrícula", () => {
    expect(leerFiltrosPadron({ matricula: "MP-0001/A.2" })).toEqual({ matricula: "MP-0001/A.2" });
  });

  it("una matrícula con caracteres ajenos no se envía y avisa", () => {
    const leido = leerFiltrosPadron({ matricula: "MP 0001" });
    expect(leido.matricula).toBeUndefined();
    expect(leido.errorMatricula).toBeTruthy();
  });

  it("una matrícula de más de 30 caracteres no se envía y avisa", () => {
    const leido = leerFiltrosPadron({ matricula: "M".repeat(31) });
    expect(leido.matricula).toBeUndefined();
    expect(leido.errorMatricula).toBeTruthy();
  });

  it("matrícula vacía o solo espacios no genera filtro ni error", () => {
    expect(leerFiltrosPadron({ matricula: "" })).toEqual({});
    expect(leerFiltrosPadron({ matricula: "   " })).toEqual({});
  });

  it("combina q y matrícula", () => {
    expect(leerFiltrosPadron({ q: "ana", matricula: "MP-0001" })).toEqual({
      q: "ana",
      matricula: "MP-0001",
    });
  });

  it("ignora el cursor aunque venga en la URL", () => {
    expect(leerFiltrosPadron({ cursor: "abc" })).toEqual({});
  });
});

describe("hrefPadron", () => {
  it("sin filtros devuelve la ruta limpia", () => {
    expect(hrefPadron({})).toBe("/padron");
  });

  it("incluye q y matrícula presentes", () => {
    expect(hrefPadron({ q: "ana", matricula: "MP-0001" })).toBe("/padron?q=ana&matricula=MP-0001");
  });

  it("escapa caracteres especiales de q", () => {
    expect(hrefPadron({ q: "an maría" })).toBe(
      `/padron?${new URLSearchParams({ q: "an maría" }).toString()}`,
    );
  });

  it("omite claves vacías", () => {
    expect(hrefPadron({ q: undefined, matricula: "MP-0001" })).toBe("/padron?matricula=MP-0001");
  });
});
