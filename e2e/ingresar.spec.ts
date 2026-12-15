import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Flujo de ingreso real: identificador (usuario, DNI o correo) y contraseña contra
// POST /v1/auth/ingreso. La API simulada acepta la clave dev de cada usuario ficticio
// como identificador, con la contraseña «prueba123!» (ingreso directo) o «inicial123!»
// (primer ingreso sin resolver).

async function completarIngreso(
  page: import("@playwright/test").Page,
  identificador: string,
  contrasena = "prueba123!",
) {
  await page.getByLabel("Usuario, DNI o correo", { exact: true }).fill(identificador);
  await page.getByLabel("Contraseña", { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: "Ingresar" }).click();
}

test.describe("ingreso con credenciales", () => {
  test("sin sesión pide ingreso, entra como secretaría y llega a legajos", async ({ page }) => {
    await page.goto("/panel/legajos");
    await expect(page).toHaveURL(/\/ingresar\?volver=%2Fpanel%2Flegajos/);
    await expect(page.getByRole("heading", { level: 1, name: "Ingresar al portal" })).toBeVisible();

    await completarIngreso(page, "secretaria");

    await expect(page).toHaveURL(/\/panel\/legajos/, { timeout: 20_000 });
  });

  test("ingresa como profesional y llega a su espacio", async ({ page }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "profesional");

    await expect(page).toHaveURL(/\/profesional/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Mi espacio" })).toBeVisible();
  });

  test("con la contraseña errada muestra el aviso uniforme y no sale de la pantalla", async ({
    page,
  }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "secretaria", "no-es-esta");

    await expect(page.getByText(/datos de ingreso no coinciden/)).toBeVisible();
    await expect(page).toHaveURL(/\/ingresar/);
  });

  test("un volver externo no sale del sitio", async ({ page }) => {
    await page.goto("/ingresar?volver=//ejemplo.invalid");
    await completarIngreso(page, "secretaria");

    await expect(page).toHaveURL(/\/panel/, { timeout: 20_000 });
    expect(page.url()).not.toContain("ejemplo.invalid");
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

  test("la pantalla de ingreso no tiene violaciones serias de accesibilidad", async ({ page }) => {
    await page.goto("/ingresar");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});

test.describe("primer ingreso con contraseña inicial", () => {
  test("la contraseña inicial lleva a la pantalla de primer ingreso y mantener sigue al destino", async ({
    page,
  }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "secretaria", "inicial123!");

    await expect(page).toHaveURL(/\/primer-ingreso\?volver=/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Su primer ingreso" })).toBeVisible();
    await expect(page.getByText(/contraseña inicial que le entregó el Colegio/)).toBeVisible();

    await page.getByRole("button", { name: "Mantener la contraseña inicial" }).click();
    await expect(page).toHaveURL(/\/panel/, { timeout: 20_000 });
  });

  test("cambiar la contraseña con datos válidos sigue al destino", async ({ page }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "profesional", "inicial123!");
    await expect(page).toHaveURL(/\/primer-ingreso\?volver=/, { timeout: 20_000 });

    await page.getByRole("button", { name: "Cambiar la contraseña" }).click();
    await page.getByLabel("Contraseña actual", { exact: true }).fill("inicial123!");
    await page.getByLabel("Contraseña nueva", { exact: true }).fill("mi-Clave2026");
    await page.getByLabel("Repita la contraseña nueva", { exact: true }).fill("mi-Clave2026");
    await page.getByRole("button", { name: "Guardar contraseña nueva" }).click();

    await expect(page).toHaveURL(/\/profesional/, { timeout: 20_000 });
  });

  test("cambiar con la actual errada muestra el aviso y no redirige", async ({ page }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "secretaria", "inicial123!");
    await expect(page).toHaveURL(/\/primer-ingreso\?volver=/, { timeout: 20_000 });

    await page.getByRole("button", { name: "Cambiar la contraseña" }).click();
    await page.getByLabel("Contraseña actual", { exact: true }).fill("no-es-esta");
    await page.getByLabel("Contraseña nueva", { exact: true }).fill("mi-Clave2026");
    await page.getByLabel("Repita la contraseña nueva", { exact: true }).fill("mi-Clave2026");
    await page.getByRole("button", { name: "Guardar contraseña nueva" }).click();

    await expect(page.getByText(/contraseña actual no es correcta/)).toBeVisible();
    await expect(page).toHaveURL(/\/primer-ingreso/);
  });

  test("la repetición distinta frena en el navegador o avisa del servidor", async ({ page }) => {
    await page.goto("/ingresar");
    await completarIngreso(page, "secretaria", "inicial123!");
    await expect(page).toHaveURL(/\/primer-ingreso\?volver=/, { timeout: 20_000 });

    await page.getByRole("button", { name: "Cambiar la contraseña" }).click();
    await page.getByLabel("Contraseña actual", { exact: true }).fill("inicial123!");
    await page.getByLabel("Contraseña nueva", { exact: true }).fill("mi-Clave2026");
    await page.getByLabel("Repita la contraseña nueva", { exact: true }).fill("otra-Cosa2026");
    await page.getByRole("button", { name: "Guardar contraseña nueva" }).click();

    await expect(page.getByText(/repetición no coincide/)).toBeVisible();
    await expect(page).toHaveURL(/\/primer-ingreso/);
  });

  test("sin sesión la pantalla de primer ingreso pide el ingreso", async ({ page }) => {
    await page.goto("/primer-ingreso");
    await expect(page).toHaveURL(/\/ingresar/);
  });

  test("la pantalla de primer ingreso no tiene violaciones serias de accesibilidad", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/primer-ingreso");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
