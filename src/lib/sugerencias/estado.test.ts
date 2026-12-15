import { describe, expect, it } from "vitest";
import { transicionesSugerencia } from "./estado";

describe("transicionesSugerencia", () => {
  it("nueva puede pasar a revisión o cerrarse, pero no responderse directo", () => {
    expect(transicionesSugerencia("nueva")).toEqual({
      puedeRevisar: true,
      puedeResponder: false,
      puedeCerrar: true,
    });
  });

  it("en revisión puede responderse o cerrarse", () => {
    expect(transicionesSugerencia("en_revision")).toEqual({
      puedeRevisar: false,
      puedeResponder: true,
      puedeCerrar: true,
    });
  });

  it("respondida solo puede cerrarse y cerrada no ofrece acciones", () => {
    expect(transicionesSugerencia("respondida")).toEqual({
      puedeRevisar: false,
      puedeResponder: false,
      puedeCerrar: true,
    });
    expect(transicionesSugerencia("cerrada")).toEqual({
      puedeRevisar: false,
      puedeResponder: false,
      puedeCerrar: false,
    });
  });
});
