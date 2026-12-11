import { expect, test } from "@playwright/test";
import { idLegajo, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// «Documentación pendiente» ya no es una sección del menú: es una vista de Legajos
// (`/panel/legajos?vista=documentacion`). `/panel/documentacion` redirige acá.
const VISTA = "/panel/legajos?vista=documentacion";

test.describe("documentación pendiente", () => {
  test("secretaría ve la vista con los faltantes y el legajo 1 no aparece", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();

    // Hay 60 legajos ficticios y el legajo 1 (Ana Ejemplo) presentó todo lo obligatorio:
    // quedan 59 con documentación pendiente. Los tests de alta que corren en paralelo contra
    // la misma API simulada pueden sumar 1 o 2 legajos nuevos (todos con documentación
    // pendiente), así que el conteo exacto depende del orden de ejecución.
    await expect(
      page.getByText(/^(59|60|61) profesionales con documentación pendiente$/),
    ).toBeVisible();
    await expect(page.getByText("MP-0002").filter({ visible: true })).toBeVisible();
    await expect(
      page.getByText("Copia del título").filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Seguro de mala praxis").filter({ visible: true }).first(),
    ).toBeVisible();

    // Ana Ejemplo no tiene obligatorios faltantes: no aparece en la lista.
    await expect(page.getByRole("link", { name: "Ana Ejemplo", exact: true })).toHaveCount(0);
  });

  test("la dirección vieja /panel/documentacion redirige conservando filtros", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/documentacion?anio=2026&estadoHabilitacion=no_habilitado");
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(/\/panel\/legajos\?vista=documentacion/);
    expect(page.url()).toContain("anio=2026");
    expect(page.url()).toContain("estadoHabilitacion=no_habilitado");
    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();
  });

  test("desde la lista de legajos se entra por la tarjeta con el conteo del año", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await page.waitForLoadState("networkidle");

    const tarjeta = page.getByRole("link", { name: /Documentación pendiente/ });
    await expect(tarjeta).toBeVisible();
    await expect(tarjeta.getByText(/\d+ legajos en \d{4}/)).toBeVisible();

    await tarjeta.click();
    // El dev server puede tardar en confirmar la navegación del cliente.
    await expect(page).toHaveURL(/\/panel\/legajos\?vista=documentacion/, {
      timeout: 20_000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();
  });

  test("tesorería también puede ver la vista", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();
    await expect(page.getByText(/profesionales con documentación pendiente/)).toBeVisible();
  });

  test("el filtro de estado queda en la URL junto a la vista", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Estado de habilitación").selectOption("no_habilitado");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("vista=documentacion");
    expect(page.url()).toContain("estadoHabilitacion=no_habilitado");
    await expect(page.getByText(/profesionales con documentación pendiente/)).toBeVisible();
  });

  test("el año elegido queda en la URL", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Año").selectOption("2026");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("vista=documentacion");
    expect(page.url()).toContain("anio=2026");
  });

  test("el nombre enlaza a la sección de documentación del legajo", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    const enlace = page
      .locator(`a[href="/panel/legajos/${idLegajo(2)}#documentacion"]`)
      .filter({ visible: true });
    await expect(enlace).toBeVisible();
    await enlace.click();
    await expect(page).toHaveURL(new RegExp(`/panel/legajos/${idLegajo(2)}#documentacion`), {
      timeout: 20_000,
    });
    await expect(
      page.getByRole("heading", { level: 2, name: "Documentación" }).first(),
    ).toBeVisible();
  });

  test("la ayuda lista los tipos de documento obligatorios y opcionales", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    const ayuda = page.getByRole("region", {
      name: "Documentación que pide el Colegio",
    });
    await expect(ayuda.getByText("Copia del título")).toBeVisible();
    await expect(ayuda.getByText("Seguro de mala praxis")).toBeVisible();
    await expect(ayuda.getByText("Foto carnet")).toBeVisible();
  });

  test("profesional ve el aviso de sin permiso", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/No tiene permiso/)).toBeVisible();
  });

  test("sin violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await page.waitForLoadState("networkidle");

    await revisarAccesibilidad(page);
  });
});
