import { describe, expect, it } from "vitest";
import { tokenConFormatoValido } from "@/lib/verificacion/token";

describe("token de verificación", () => {
  it("acepta un base64url de 43 caracteres", () => {
    expect(tokenConFormatoValido("tokenHabilitadoDePrueba00000000000000000001")).toBe(true);
    expect(tokenConFormatoValido("a".repeat(43))).toBe(true);
    expect(tokenConFormatoValido("Ab9_-".repeat(8) + "abc")).toBe(true);
  });

  it("rechaza largos distintos de 43", () => {
    expect(tokenConFormatoValido("")).toBe(false);
    expect(tokenConFormatoValido("0000")).toBe(false);
    expect(tokenConFormatoValido("a".repeat(42))).toBe(false);
    expect(tokenConFormatoValido("a".repeat(44))).toBe(false);
  });

  it("rechaza caracteres fuera de base64url", () => {
    expect(tokenConFormatoValido("a".repeat(42) + "+")).toBe(false);
    expect(tokenConFormatoValido("a".repeat(42) + "=")).toBe(false);
    expect(tokenConFormatoValido("a".repeat(42) + " ")).toBe(false);
    expect(tokenConFormatoValido("../../etc/passwd..../aaaaabbbbbcccccdddd")).toBe(false);
  });
});
