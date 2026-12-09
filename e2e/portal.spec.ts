import { expect, test } from "@playwright/test";
import { revisarAccesibilidad } from "./ayudantes";

test.describe("portal público: autoridades, legislación y portada", () => {
  test("/autoridades muestra la comisión publicada", async ({ page }) => {
    await page.goto("/autoridades");
    await expect(page.getByRole("heading", { level: 1, name: "Autoridades" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "Comisión directiva" })).toBeVisible();
  });

  test("/legislacion muestra la ley con el enlace a la fuente oficial", async ({ page }) => {
    await page.goto("/legislacion");
    await expect(page.getByRole("heading", { level: 1, name: "Legislación" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("heading", { name: "Ley 5784/13 del ejercicio de la podología" }),
    ).toBeVisible();
    const fuente = page.getByRole("link", { name: /Fuente oficial/ });
    await expect(fuente).toBeVisible();
    await expect(fuente).toHaveAttribute("rel", /noopener/);
    await expect(fuente).toHaveAttribute("target", "_blank");
  });

  test("la portada destaca próximas capacitaciones sin mostrar borradores", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("heading", { level: 2, name: "Próximas capacitaciones" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Curso de pie diabético" })).toBeVisible();
    await expect(page.getByText("Borrador sin publicar")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Ver todos los cursos" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver eventos" })).toBeVisible();
  });

  for (const ruta of ["/", "/autoridades", "/legislacion"]) {
    test(`sin violaciones serias de accesibilidad en ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      await page.waitForLoadState("networkidle");
      await revisarAccesibilidad(page);
    });
  }
});
