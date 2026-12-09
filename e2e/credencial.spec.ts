import { expect, test } from "@playwright/test";
import { idLegajo, ingresarComo, legajoExclusivo, revisarAccesibilidad } from "./ayudantes";
import { ID_PROFESIONAL_SIN_CREDENCIAL } from "./api-simulada/datos.mjs";

// Credencial con QR: pieza imprimible de 85 × 55 mm, emisión y revocación con confirmación.

test.describe("credencial del panel", () => {
  test("secretaría ve la pieza con matrícula, emisión y QR, sin datos prohibidos", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}/credencial`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Credencial de Ana Ejemplo");
    await expect(page.getByText("MP-0001")).toBeVisible();
    await expect(page.getByText(/Emitida el/)).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Código QR de verificación de matrícula" }),
    ).toBeVisible();
    await expect(page.getByText("Verificación de matrícula")).toBeVisible();

    // Sin DNI, sin vencimiento y sin estado de habilitación impreso (RN-1.4).
    await expect(page.getByText(/DNI/)).toHaveCount(0);
    await expect(page.getByText(/Vencimiento|Vence/)).toHaveCount(0);
    await expect(page.getByText(/Activo/)).toHaveCount(0);
    // El token y la URL de verificación no se muestran como texto.
    const texto = (await page.getByTestId("pieza-credencial").textContent()) ?? "";
    expect(texto).not.toContain("token");
    expect(texto).not.toContain("verificar/");

    await expect(page.getByRole("button", { name: "Imprimir credencial" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Emitir una nueva credencial" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Revocar credencial" })).toBeVisible();
  });

  test("al imprimir la pieza mide 85 por 55 milímetros", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}/credencial`);
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("pieza-credencial")).toBeVisible();

    await page.emulateMedia({ media: "print" });
    const caja = await page.getByTestId("pieza-credencial").boundingBox();
    expect(caja).not.toBeNull();
    // 85 mm ≈ 321,3 px y 55 mm ≈ 207,9 px a 96 dpi, con tolerancia de ±4 px.
    expect(Math.abs((caja?.width ?? 0) - 321.3)).toBeLessThanOrEqual(4);
    expect(Math.abs((caja?.height ?? 0) - 207.9)).toBeLessThanOrEqual(4);
  });

  test("un legajo sin credencial muestra el vacío con el botón de emitir", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    // Solo lectura: este legajo de la API simulada arranca sin credencial y no se muta acá.
    await page.goto(`/panel/legajos/${ID_PROFESIONAL_SIN_CREDENCIAL}/credencial`);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByText("Todavía no hay credencial vigente para este legajo."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Emitir credencial" })).toBeVisible();
  });

  test("emite con confirmación y revoca con confirmación destructiva", async ({
    page,
    context,
  }, testInfo) => {
    const legajo = legajoExclusivo(testInfo, 1);
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${legajo}/credencial`);
    await page.waitForLoadState("networkidle");

    // Los legajos exclusivos arrancan sin credencial: primero se emite.
    await expect(
      page.getByText("Todavía no hay credencial vigente para este legajo."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Emitir credencial" }).click();
    await expect(
      page.getByText(
        "Se emite una credencial nueva. Si había una vigente, deja de verificar y el QR impreso anterior queda inválido.",
      ),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirmar emisión" }).click();

    await expect(
      page.getByRole("img", { name: "Código QR de verificación de matrícula" }),
    ).toBeVisible();
    await expect(page.getByText("Credencial emitida.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Imprimir credencial" })).toBeVisible();

    // Revocar exige la confirmación destructiva y vuelve al estado vacío.
    await page.getByRole("button", { name: "Revocar credencial" }).click();
    await expect(
      page.getByText("El QR impreso deja de verificar. Esta acción no se puede deshacer."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirmar revocación" }).click();

    await expect(page.getByText("Credencial revocada.")).toBeVisible();
    await expect(
      page.getByText("Todavía no hay credencial vigente para este legajo."),
    ).toBeVisible();
  });

  test("tesorería no tiene permiso para la credencial del legajo", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(`/panel/legajos/${idLegajo(1)}/credencial`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("tesorería tampoco entra a la sección Credenciales", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel/credenciales");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("la sección Credenciales orienta hacia la ficha de cada legajo", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/credenciales");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Credenciales" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ir a legajos" })).toHaveAttribute(
      "href",
      "/panel/legajos",
    );
  });

  test("sin violaciones de accesibilidad serias en la credencial del panel", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}/credencial`);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("MP-0001")).toBeVisible();
    await revisarAccesibilidad(page);
  });
});

test.describe("mi credencial", () => {
  test("el profesional ve su credencial con su matrícula y la explicación del QR", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-credencial");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mi credencial");
    await expect(page.getByText("MP-0001")).toBeVisible();
    await expect(page.getByText(/Emitida el/)).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Código QR de verificación de matrícula" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Quien escanee el QR verá su nombre, su matrícula, si está habilitado y el Colegio.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Imprimir credencial" })).toBeVisible();

    // La pieza propia tampoco imprime datos prohibidos.
    await expect(page.getByText(/DNI/)).toHaveCount(0);
    await expect(page.getByText(/Vencimiento|Vence/)).toHaveCount(0);
    await expect(page.getByText(/Activo/)).toHaveCount(0);
  });

  test("una cuenta sin legajo ve el aviso de cuenta no vinculada", async ({ page, context }) => {
    await ingresarComo(context, "profesional-sin-legajo");
    await page.goto("/profesional/mi-credencial");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/Su cuenta todavía no está vinculada a un legajo/)).toBeVisible();
    await expect(page.getByText(/Avísele a secretaría/)).toBeVisible();
  });

  test("sin violaciones de accesibilidad serias en mi credencial", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-credencial");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("MP-0001")).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
