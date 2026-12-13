import { expect, test } from "@playwright/test";
import { ingresarComo } from "./ayudantes";

// Riel lateral de las zonas privadas: estado contraído con tooltips, Drawer en móvil
// y enlaces de archivo que abren en otra pestaña.

test.describe("barra lateral en escritorio", () => {
  test("marca el activo, se contrae a íconos con tooltip y sigue navegando", async ({
    page,
    context,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "solo escritorio");
    await ingresarComo(context, "secretaria");
    await page.goto("/panel");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("navigation", { name: "Panel del Colegio" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Inicio del panel" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.getByRole("button", { name: "Contraer barra lateral" }).click();
    const desplegar = page.getByRole("button", { name: "Desplegar barra lateral" });
    await expect(desplegar).toHaveAttribute("aria-expanded", "false");

    // El ancho se anima al contraerse: se espera a que termine la transición.
    await expect
      .poll(() => page.locator("#barra-lateral").evaluate((el) => el.clientWidth))
      .toBeLessThanOrEqual(96);

    const legajos = page
      .getByRole("navigation", { name: "Panel del Colegio" })
      .getByRole("link", { name: "Legajos", exact: true });
    await legajos.hover();
    await expect(page.getByRole("tooltip")).toContainText("Legajos");

    await legajos.click();
    await expect(page).toHaveURL(/\/panel\/legajos/);
    await expect(
      page
        .getByRole("navigation", { name: "Panel del Colegio" })
        .getByRole("link", { name: "Legajos", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("barra lateral en celular", () => {
  test("el botón Menú abre el cajón y navegar lo cierra", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "celular", "solo celular");
    await ingresarComo(context, "secretaria");
    await page.goto("/panel");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Abrir menú" }).click();
    const cajon = page.getByRole("dialog");
    await expect(cajon).toBeVisible();
    await cajon.getByRole("link", { name: "Legajos" }).click();

    await expect(page).toHaveURL(/\/panel\/legajos/);
    await expect(cajon).toBeHidden();
  });
});

test.describe("enlaces de archivo", () => {
  test("el PDF de requisitos abre en otra pestaña", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "solo escritorio");
    await ingresarComo(context, "profesional");
    await page.goto("/profesional");
    await page.waitForLoadState("networkidle");

    const requisitos = page.getByRole("link", { name: /Requisitos 2026 \(PDF\)/ });
    await expect(requisitos).toHaveAttribute(
      "href",
      "/documentos/requisitos-matriculacion-2026.pdf",
    );
    await expect(requisitos).toHaveAttribute("target", "_blank");
  });
});
