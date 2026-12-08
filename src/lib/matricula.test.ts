import { describe, expect, it } from "vitest";
import { matriculaVisible } from "@/lib/matricula";

describe("matrícula visible", () => {
  it("acepta un número corto", () => {
    expect(matriculaVisible("0000")).toBe("0000");
  });

  it("rechaza texto que no es una matrícula", () => {
    expect(matriculaVisible("../../secreto")).toBeNull();
    expect(matriculaVisible("a".repeat(40))).toBeNull();
  });
});
