import { expect, test } from "@playwright/test";
import { revisarAccesibilidad } from "./ayudantes";

test.describe("tema de colores", () => {
  test("se elige desde el pie, se aplica al instante y queda guardado", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-tema", "quebrada");

    const disparador = page.getByRole("button", { name: /Tema: Quebrada/ });
    await disparador.scrollIntoViewIfNeeded();
    await disparador.click();
    const dialogo = page.getByRole("dialog", { name: "Tema de colores" });
    await expect(dialogo).toBeVisible();
    await expect(dialogo.getByRole("radio")).toHaveCount(6);

    await dialogo.locator("label", { hasText: "Carnaval" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-tema", "carnaval");
    await expect(dialogo.getByRole("radio", { name: /Carnaval/ })).toBeChecked();

    await page.keyboard.press("Escape");
    await expect(dialogo).toBeHidden();
    await expect(page.getByRole("button", { name: /Tema: Carnaval/ })).toBeVisible();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-tema", "carnaval");
  });

  test("ignora un valor guardado desconocido", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("cp-tema", "oscuro"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-tema", "quebrada");
  });

  test("el selector abierto no tiene violaciones de accesibilidad serias", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const disparador = page.getByRole("button", { name: /Tema:/ });
    await disparador.scrollIntoViewIfNeeded();
    await disparador.click();
    await expect(page.getByRole("dialog", { name: "Tema de colores" })).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
