import { describe, expect, it } from "vitest";
import { generarQrSvg } from "@/lib/credencial/qr";

describe("generarQrSvg", () => {
  it("genera un SVG para una URL https", async () => {
    const svg = await generarQrSvg("https://ejemplo.invalid/verificar/token-opaco-de-prueba");
    expect(svg).toMatch(/^<svg/);
    expect(svg).toContain("</svg>");
    // Verde oscuro de marca, excepción documentada en qr.ts.
    expect(svg).toContain("#06402A");
  });

  it("acepta http solo para localhost fuera de producción", async () => {
    const svg = await generarQrSvg("http://127.0.0.1:3100/verificar/token-opaco-de-prueba");
    expect(svg).toMatch(/^<svg/);
  });

  it("rechaza esquemas que no son http(s)", async () => {
    await expect(generarQrSvg("javascript:alert(1)")).rejects.toThrow();
    await expect(generarQrSvg("data:text/html,holis")).rejects.toThrow();
    await expect(generarQrSvg("ftp://ejemplo.invalid/x")).rejects.toThrow();
  });

  it("rechaza texto que no es URL", async () => {
    await expect(generarQrSvg("no-es-una-url")).rejects.toThrow();
  });
});
