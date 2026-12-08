import { expect, test } from "@playwright/test";

test("la portada lleva al padrón, a la verificación y a la reserva", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Colegio de Podólogos de la Provincia de Jujuy",
  );

  await page.getByRole("link", { name: "Ver profesionales habilitados" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Profesionales habilitados");

  await page.goto("/verificar/0000");
  await expect(page.getByText("Matrícula indicada: 0000")).toBeVisible();
  await expect(page.getByText("no consultó el padrón")).toBeVisible();

  await page.goto("/reservar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Reservar un turno");
  await expect(page.getByRole("listitem").filter({ hasText: "Ingresar el DNI." })).toBeVisible();

  await page.goto("/panel/legajos");
  await expect(page.getByRole("status")).toContainText("el control no está activo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Legajos");
});
