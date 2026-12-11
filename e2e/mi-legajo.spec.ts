import { expect, test } from "@playwright/test";
import { URL_API_SIMULADA, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// «Mi legajo» del profesional: solo lectura, con estado de cuenta no vinculada.

test.describe("mi legajo", () => {
  test("el profesional ve sus datos y la documentación que devuelve la API", async ({
    page,
    context,
    request,
  }) => {
    await ingresarComo(context, "profesional");

    // La documentación pendiente esperada es exactamente la que devuelve la API simulada.
    const respuesta = await request.get(`${URL_API_SIMULADA}/v1/profesionales/yo`, {
      headers: {
        Authorization: "Bearer simulado.profesional",
        "X-Tenant-Slug": "colegio-podologos-jujuy",
      },
    });
    const legajo = await respuesta.json();

    await page.goto("/profesional/mi-legajo");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mi legajo");
    await expect(page.getByText("Ana Ejemplo")).toBeVisible();
    await expect(page.getByText("MP-0001").first()).toBeVisible();
    await expect(page.getByText("Habilitado", { exact: true })).toBeVisible();

    if (legajo.documentacionFaltante.length === 0) {
      await expect(page.getByText("No tiene documentación pendiente.")).toBeVisible();
    } else {
      for (const tipo of legajo.documentacionFaltante) {
        await expect(page.getByText(tipo.nombre, { exact: true })).toBeVisible();
      }
    }

    // Datos personales propios y formación estructurada.
    await expect(page.getByText("Mis datos personales")).toBeVisible();
    await expect(page.getByText("00.000.001")).toBeVisible();
    await expect(page.getByText("Alta en la matrícula")).toBeVisible();
    await expect(page.getByText("Mi formación")).toBeVisible();
    await expect(page.getByText("Instituto Ficticio de Podología")).toBeVisible();
    await expect(page.getByText("2019").first()).toBeVisible();

    await expect(page.getByText(/avísele a secretaría/i)).toBeVisible();
    await expect(
      page.locator("#contenido").getByRole("link", { name: "Mi credencial" }),
    ).toBeVisible();
  });

  test("una cuenta sin legajo ve el aviso de cuenta no vinculada", async ({ page, context }) => {
    await ingresarComo(context, "profesional-sin-legajo");
    await page.goto("/profesional/mi-legajo");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/Su cuenta todavía no está vinculada a un legajo/)).toBeVisible();
  });

  test("secretaría no entra a la zona del profesional", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/profesional/mi-legajo");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("sin violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-legajo");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("MP-0001").first()).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
