import { expect, test } from "@playwright/test";
import { esperarCarga, idLegajo, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// «Documentación pendiente» es la bandeja de la reunión (H-1.27): obligatorios sin
// aprobar, sin importar el año, con desglose por situación. Es parte del panel
// operativo: exige `panel.leer`, así que tesorería no la ve hasta que PA-1.15 se cierre.
const VISTA = "/panel/legajos?vista=documentacion";

test.describe("documentación pendiente", () => {
  test("secretaría ve la bandeja con el desglose por situación", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await esperarCarga(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();

    // Los 60 legajos ficticios deben obligatorios sin aprobar; los tests de alta que
    // corren en paralelo contra la misma API simulada pueden sumar alguno más.
    await expect(page.getByText(/^\d+ legajos con documentación incompleta$/)).toBeVisible();

    // El desglose por situación se lee en texto: sin presentar, en revisión, observados.
    await expect(page.getByText(/sin presentar/).first()).toBeVisible();

    // Ana Ejemplo (legajo 1) tiene el DNI presentado en revisión y el seguro observado:
    // aparece en la bandeja con su desglose. El «sin presentar» lo aportan otros legajos.
    const filaAna = page.getByRole("listitem").filter({ hasText: "Ana Ejemplo" });
    await expect(filaAna.getByText(/en revisión/)).toBeVisible();
    await expect(filaAna.getByText(/observado/)).toBeVisible();
  });

  test("la dirección vieja /panel/documentacion redirige conservando filtros", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/documentacion?estadoHabilitacion=no_habilitado");
    await esperarCarga(page);
    await expect(page).toHaveURL(/\/panel\/legajos\?vista=documentacion/);
    expect(page.url()).toContain("estadoHabilitacion=no_habilitado");
    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();
  });

  test("desde la lista de legajos se entra por el enlace con el conteo", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    const tarjeta = page.getByRole("link", { name: /Documentación pendiente/ });
    await expect(tarjeta).toBeVisible();
    await expect(tarjeta.getByText(/\d+\+? legajos incompletos|Ver el detalle/)).toBeVisible();

    await tarjeta.click();
    // El dev server puede tardar en confirmar la navegación del cliente.
    await expect(page).toHaveURL(/\/panel\/legajos\?vista=documentacion/, {
      timeout: 20_000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Documentación pendiente" }),
    ).toBeVisible();
  });

  test("tesorería no ve la bandeja: es parte del panel operativo", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(VISTA);
    await esperarCarga(page);
    // H-1.27: la bandeja exige `panel.leer` y tesorería no lo tiene (PA-1.15 abierta).
    await expect(page.getByText(/No tiene permiso/)).toBeVisible();
  });

  test("el filtro de estado queda en la URL junto a la vista", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await esperarCarga(page);
    await page.getByLabel("Estado de habilitación").selectOption("no_habilitado");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await esperarCarga(page);
    expect(page.url()).toContain("vista=documentacion");
    expect(page.url()).toContain("estadoHabilitacion=no_habilitado");
    await expect(page.getByText(/legajos? con documentación incompleta/)).toBeVisible();
  });

  test("el nombre enlaza a la sección de documentación del legajo", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await esperarCarga(page);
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

  test("profesional ve el aviso de sin permiso", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto(VISTA);
    await esperarCarga(page);
    await expect(page.getByText(/No tiene permiso/)).toBeVisible();
  });

  test("sin violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(VISTA);
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
