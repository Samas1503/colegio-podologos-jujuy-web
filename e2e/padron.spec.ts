import { expect, test, type Page } from "@playwright/test";
import { revisarAccesibilidad } from "./ayudantes";

/** Filas visibles según el proyecto: tarjetas en celular, filas de tabla en escritorio y tablet. */
function filasVisibles(page: Page, esCelular: boolean) {
  return esCelular
    ? page.getByRole("list", { name: "Lista de profesionales habilitados" }).getByRole("listitem")
    : page.locator("tbody tr");
}

test.describe("padrón público", () => {
  test("muestra solo habilitados, con nombre y matrícula, sin estados ajenos", async ({
    page,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Profesionales habilitados" }),
    ).toBeVisible();
    await expect(page.getByText("Ana Ejemplo").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText("MP-0001").filter({ visible: true }).first()).toBeVisible();

    // El backend solo devuelve habilitados: nunca aparecen otros estados.
    await expect(page.getByText("No habilitado")).toHaveCount(0);
    await expect(page.getByText("Pendiente")).toHaveCount(0);

    // El contador anuncia la cantidad en aria-live.
    await expect(page.getByText(/Se muestran \d+ profesionales habilitados/)).toBeVisible();

    const total = await filasVisibles(page, esCelular).count();
    expect(total).toBeGreaterThan(0);
  });

  test("buscar «ana» filtra la lista y deja q en la URL", async ({ page }) => {
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Buscar por nombre o matrícula").fill("ana");
    await page.getByRole("button", { name: "Buscar" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("q=ana");
    await expect(page.getByText("Ana Ejemplo").filter({ visible: true }).first()).toBeVisible();
  });

  test("una matrícula exacta muestra exactamente un profesional", async ({ page }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await page.goto("/padron?matricula=MP-0001");
    await page.waitForLoadState("networkidle");

    await expect(filasVisibles(page, esCelular)).toHaveCount(1);
    await expect(page.getByText("Se muestra 1 profesional habilitado")).toBeVisible();
    await expect(page.getByText("MP-0001").filter({ visible: true }).first()).toBeVisible();
  });

  test("q de un carácter avisa el mínimo sin romper la página", async ({ page }) => {
    await page.goto("/padron?q=a");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Escriba al menos 2 caracteres.")).toBeVisible();
    // La búsqueda inválida no se envía: el padrón sigue cargando normal.
    await expect(page.getByText(/Se muestran \d+ profesionales habilitados/)).toBeVisible();
  });

  test("una búsqueda sin resultados muestra el estado vacío con la ayuda de matrícula", async ({
    page,
  }) => {
    await page.goto("/padron?q=zzzz");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByText("No encontramos profesionales habilitados con esa búsqueda."),
    ).toBeVisible();
    await expect(
      page.getByText("verifique que esté escrita igual que en la credencial."),
    ).toBeVisible();
  });

  test("un error del servidor muestra el estado de error con Reintentar", async ({ page }) => {
    await page.goto("/padron?q=falla");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByText("No pudimos cargar el padrón. Intente de nuevo en unos minutos."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  });

  test("el HTML no expone identificadores internos ni correos", async ({ page }) => {
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Ana Ejemplo").filter({ visible: true }).first()).toBeVisible();

    const html = await page.content();
    expect(html).not.toContain("30000000-0000");
    expect(html).not.toContain("@ejemplo.invalid");
  });

  test("el pie enlaza a la verificación de la credencial", async ({ page }) => {
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Para confirmar la habilitación de una credencial")).toBeVisible();
    await page.getByRole("link", { name: "verifique la credencial en línea" }).click();
    await expect(page).toHaveURL(/\/verificar/);
  });

  test("no tiene violaciones de accesibilidad serias", async ({ page }) => {
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/Se muestran \d+ profesionales habilitados/)).toBeVisible();

    await revisarAccesibilidad(page);
  });

  test("en 360 px de ancho no hay scroll horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/padron");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/Se muestran \d+ profesionales habilitados/)).toBeVisible();

    const medidas = await page.evaluate(() => ({
      total: document.documentElement.scrollWidth,
      visible: document.documentElement.clientWidth,
    }));
    expect(medidas.total).toBeLessThanOrEqual(medidas.visible);
  });
});
