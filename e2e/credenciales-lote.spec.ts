import { expect, test, type APIRequestContext } from "@playwright/test";
import { URL_API_SIMULADA, ingresarComo } from "./ayudantes";

// Emisión y la impresión en lote de credenciales. Solo escritorio: la tabla del listado
// y las hojas A4 son flujos de imprenta, y el lote muta el estado compartido de la API
// simulada (se restaura al final del test).

test.describe("credenciales en lote", () => {
  // El proyecto tablet no corre este spec (ver testMatch en playwright.config.ts).
  test.skip(({ isMobile }) => Boolean(isMobile), "Solo escritorio.");

  test("el listado muestra KPIs y filas con el estado de cada credencial", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/credenciales");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Credenciales" })).toBeVisible();
    await expect(page.getByText("Habilitados", { exact: true })).toBeVisible();
    await expect(page.getByText("Con credencial")).toBeVisible();
    await expect(page.getByText("Sin credencial")).toBeVisible();
    // La lista repite las filas en tarjetas (mobile) y tabla (md+): una copia queda oculta.
    await expect(page.locator("span:visible", { hasText: /Emitida el/ }).first()).toBeVisible();
    await expect(page.locator("span:visible", { hasText: "Sin emitir" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Emitir las faltantes \(\d+\)/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Imprimir en lote" })).toHaveAttribute(
      "href",
      "/panel/credenciales/imprimir",
    );
  });

  test("la emisión en lote pide confirmación y reporta el resultado", async ({
    page,
    context,
    request,
  }) => {
    // Fotografía previa: ids de habilitados sin credencial, para restaurar al final.
    const faltantes = await habilitadosSinCredencial(request);
    expect(faltantes.length).toBeGreaterThan(0);

    await ingresarComo(context, "secretaria");
    await page.goto("/panel/credenciales");
    await page.waitForLoadState("networkidle");

    try {
      await page
        .getByRole("button", { name: `Emitir las faltantes (${faltantes.length})` })
        .click();
      await expect(
        page.getByText(
          `Se van a emitir ${faltantes.length} credenciales nuevas, una por cada profesional habilitado sin credencial. Cada una tendrá su propio QR de verificación.`,
        ),
      ).toBeVisible();
      await page.getByRole("button", { name: `Emitir ${faltantes.length} credenciales` }).click();

      await expect(
        page.getByRole("status").getByText(/Se emitieron \d+ credenciales/),
      ).toBeVisible();
    } finally {
      // Restaurar: revocar las credenciales que el lote acaba de emitir.
      for (const id of faltantes) {
        await request.post(`${URL_API_SIMULADA}/v1/profesionales/${id}/credencial/revocar`, {
          headers: { authorization: "Bearer simulado.secretaria" },
        });
      }
    }
  });

  test("la impresión en lote arma hojas de frentes y de dorsos", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/credenciales/imprimir");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Imprimir credenciales en lote" }),
    ).toBeVisible();
    await expect(page.getByText(/Imprima a doble faz, volteando por el borde largo/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Imprimir credencial" })).toBeVisible();

    // Hojas de frentes primero y de dorsos después, espejadas para doble faz.
    const frentes = page.locator('section[data-cara="frente"]');
    const dorsos = page.locator('section[data-cara="dorso"]');
    await expect(frentes.first()).toBeVisible();
    await expect(dorsos.first()).toBeVisible();
    expect(await frentes.count()).toBeGreaterThanOrEqual(1);
    expect(await dorsos.count()).toBe(await frentes.count());
    await expect(frentes.first().getByTestId("pieza-credencial-frente").first()).toBeVisible();
    await expect(dorsos.first().getByTestId("pieza-credencial-dorso").first()).toBeVisible();
  });
});

/** Ids de los profesionales habilitados sin credencial vigente, según la API simulada. */
async function habilitadosSinCredencial(request: APIRequestContext): Promise<string[]> {
  const sesion = { authorization: "Bearer simulado.secretaria" };
  const lista = await request.get(
    `${URL_API_SIMULADA}/v1/profesionales?estadoHabilitacion=habilitado&limite=100`,
    { headers: sesion },
  );
  const { datos } = await lista.json();
  const ids: string[] = [];
  for (const profesional of datos) {
    const detalle = await request.get(`${URL_API_SIMULADA}/v1/profesionales/${profesional.id}`, {
      headers: sesion,
    });
    const { credencial } = await detalle.json();
    if (!credencial) ids.push(profesional.id);
  }
  return ids;
}
