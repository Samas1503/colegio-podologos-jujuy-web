import { expect, test } from "@playwright/test";
import { revisarAccesibilidad } from "./ayudantes";

test.describe("portada pública", () => {
  test("presenta al Colegio y navega al padrón y a la verificación", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Colegio de Podólogos de la Provincia de Jujuy",
    );
    await expect(page.getByRole("heading", { level: 1, name: "Colegio de Podólogos" })).toHaveCount(
      1,
    );

    await page.getByRole("link", { name: "Ver profesionales habilitados" }).click();
    await expect(page).toHaveURL(/\/padron/);

    await page.goto("/");
    await page.getByRole("link", { name: "Verificar una credencial" }).first().click();
    await expect(page).toHaveURL(/\/verificar/);
  });

  test("el acceso destacado lleva a /ingresar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ingresar al portal" }).first().click();
    await expect(page).toHaveURL(/\/ingresar/);
  });

  test("no tiene violaciones de accesibilidad serias", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });

  test("en 360 px de ancho no hay scroll horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const medidas = await page.evaluate(() => ({
      total: document.documentElement.scrollWidth,
      visible: document.documentElement.clientWidth,
    }));
    expect(medidas.total).toBeLessThanOrEqual(medidas.visible);
  });
});
