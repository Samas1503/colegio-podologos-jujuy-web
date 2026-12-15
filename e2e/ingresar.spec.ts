import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Flujo de ingreso del modo desarrollo: selector de usuario de prueba, cookie y volver seguro.
// La API simulada acepta POST /v1/auth/dev/sesion y devuelve tokens `simulado.<clave>`.

test.describe("ingreso local", () => {
  test("sin sesión pide ingreso, entra como secretaría y llega a legajos", async ({ page }) => {
    await page.goto("/panel/legajos");
    await expect(page).toHaveURL(/\/ingresar\?volver=%2Fpanel%2Flegajos/);
    await expect(page.getByRole("heading", { level: 1, name: "Ingresar al portal" })).toBeVisible();
    await expect(
      page.getByText("Modo desarrollo: usuarios ficticios del backend local."),
    ).toBeVisible();

    await page.getByRole("radio", { name: "Secretaría", exact: true }).check();
    await page.getByRole("button", { name: "Entrar con usuario de prueba" }).click();

    await expect(page).toHaveURL(/\/panel\/legajos/);
  });

  test("ingresa como profesional y llega a su espacio", async ({ page }) => {
    await page.goto("/ingresar");
    await page.getByRole("radio", { name: "Profesional matriculado" }).check();
    await page.getByRole("button", { name: "Entrar con usuario de prueba" }).click();

    await expect(page).toHaveURL(/\/profesional/);
    await expect(page.getByRole("heading", { level: 1, name: "Mi espacio" })).toBeVisible();
  });

  test("cerrar sesión vuelve al ingreso con aviso y una URL privada pide ingreso de nuevo", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel");
    await esperarCarga(page);
    const abrirMenu = page.getByRole("button", { name: "Abrir menú" });
    if (await abrirMenu.isVisible()) await abrirMenu.click();
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/ingresar\?salida=1/);
    await expect(page.getByRole("status").filter({ hasText: "Cerró la sesión." })).toBeVisible();

    await page.goto("/panel");
    await expect(page).toHaveURL(/\/ingresar\?volver=%2Fpanel/);
  });

  test("un volver externo no sale del sitio", async ({ page }) => {
    await page.goto("/ingresar?volver=//ejemplo.invalid");
    await page.getByRole("radio", { name: "Secretaría", exact: true }).check();
    await page.getByRole("button", { name: "Entrar con usuario de prueba" }).click();

    await expect(page).toHaveURL(/\/panel/);
    expect(page.url()).not.toContain("ejemplo.invalid");
  });

  test("la pantalla de ingreso no tiene violaciones serias de accesibilidad", async ({ page }) => {
    await page.goto("/ingresar");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
