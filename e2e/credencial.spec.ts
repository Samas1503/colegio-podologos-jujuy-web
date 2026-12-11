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
    await expect(page.getByText("MP-0001").first()).toBeVisible();
    await expect(page.getByText(/EMISIÓN/)).toBeVisible();

    // En pantallas chicas el dorso está tras su botón; en lg se ven las dos caras.
    const solapaDorso = page.getByRole("button", { name: "Dorso", exact: true });
    if (await solapaDorso.isVisible()) {
      await solapaDorso.click();
      await expect(solapaDorso).toHaveAttribute("aria-pressed", "true");
    }
    const dorso = page.locator('[data-testid="pieza-credencial-dorso"]:visible');
    await expect(dorso).toBeVisible();
    await expect(dorso.getByText("ACREDITACIÓN PROFESIONAL")).toBeVisible();
    await expect(dorso.getByText("Profesional de la Salud Podológica.")).toBeVisible();
    await expect(
      dorso.getByRole("img", { name: "Código QR de verificación de matrícula" }),
    ).toBeVisible();
    await expect(dorso.getByText("VERIFICACIÓN DE MATRÍCULA")).toBeVisible();

    // Sin DNI, sin vencimiento y sin estado de habilitación impreso (RN-1.4).
    await expect(page.getByText(/DNI/)).toHaveCount(0);
    await expect(page.getByText(/Vencimiento|Vence/)).toHaveCount(0);
    await expect(page.getByText(/Activo/)).toHaveCount(0);
    // El token y la URL de verificación no se muestran como texto (en ninguna cara).
    const texto =
      ((await page.getByTestId("pieza-credencial-frente").last().textContent()) ?? "") +
      ((await page.getByTestId("pieza-credencial-dorso").last().textContent()) ?? "");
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
    await expect(page.getByTestId("pieza-credencial-frente").first()).toBeVisible();

    await page.emulateMedia({ media: "print" });
    // 85 mm ≈ 321,3 px y 55 mm ≈ 207,9 px a 96 dpi, con tolerancia de ±4 px.
    for (const cara of ["frente", "dorso"]) {
      const caja = await page.locator(`[data-cara="${cara}"] article`).boundingBox();
      expect(caja).not.toBeNull();
      expect(Math.abs((caja?.width ?? 0) - 321.3)).toBeLessThanOrEqual(4);
      expect(Math.abs((caja?.height ?? 0) - 207.9)).toBeLessThanOrEqual(4);
    }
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

    await expect(page.getByText("Credencial emitida.")).toBeVisible();
    // En pantallas chicas el dorso queda tras su solapa. El refresh posterior a la
    // acción puede remontar la pieza y volver a Frente: reintentar hasta que el QR
    // quede visible con el refresh ya asentado.
    const solapaDorso = page.getByRole("button", { name: "Dorso", exact: true });
    const qr = page.getByRole("img", { name: "Código QR de verificación de matrícula" });
    await expect(async () => {
      if (await solapaDorso.isVisible()) await solapaDorso.click();
      await expect(qr).toBeVisible({ timeout: 1000 });
    }).toPass();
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

  test("la sección Credenciales lista a los habilitados con su estado", async ({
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
    await expect(page.getByRole("link", { name: "Ana Ejemplo", exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ver credencial de Ana Ejemplo", exact: true }),
    ).toHaveAttribute("href", `/panel/legajos/${idLegajo(1)}/credencial`);
    await expect(page.getByRole("link", { name: "Imprimir en lote" })).toBeVisible();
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
    await expect(page.getByText(/EMISIÓN/)).toBeVisible();
    const solapaDorso = page.getByRole("button", { name: "Dorso", exact: true });
    if (await solapaDorso.isVisible()) await solapaDorso.click();
    await expect(
      page
        .locator('[data-testid="pieza-credencial-dorso"]:visible')
        .getByRole("img", { name: "Código QR de verificación de matrícula" }),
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
