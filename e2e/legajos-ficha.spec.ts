import { expect, test } from "@playwright/test";
import { idLegajo, ingresarComo, legajoExclusivo, revisarAccesibilidad } from "./ayudantes";
import { ID_PROFESIONAL_CON_ERROR } from "./api-simulada/datos.mjs";

test.describe("ficha de legajo", () => {
  test("muestra los datos del asociado, la planilla humanizada, la documentación y la credencial", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Ana Ejemplo" })).toBeVisible();
    await expect(page.getByText("MP-0001").first()).toBeVisible();
    await expect(page.getByText("Habilitado").first()).toBeVisible();

    // Datos de planilla humanizados; las claves internas no se muestran.
    await expect(page.getByText("Fecha de ingreso")).toBeVisible();
    await expect(page.getByText("Especialidades")).toBeVisible();
    await expect(
      page.getByLabel("Especialidades").getByText("Pie diabético", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("_origen")).toHaveCount(0);
    await expect(page.getByText("planilla-ficticia")).toHaveCount(0);

    // Documentación agrupada por año, con la pieza y su estado en texto.
    // (El aside también tiene una tarjeta «Documentación»: se mira la primera.)
    await expect(
      page.getByRole("heading", { level: 2, name: "Documentación" }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Copia del título").filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("Presentado").filter({ visible: true }).first()).toBeVisible();

    // Sección credencial con acceso a la pantalla de credencial.
    await expect(page.getByRole("heading", { level: 2, name: "Credencial" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver credencial y QR" })).toBeVisible();

    // Secretaría ve los datos personales en la cabecera, con el aviso de uso interno.
    await expect(page.getByText("Datos personales", { exact: true })).toBeVisible();
    await expect(page.getByText("00.000.001")).toBeVisible();
    await expect(
      page.getByText("Datos personales: uso interno del Colegio. El acceso queda registrado."),
    ).toBeVisible();

    // Formación del legajo 1 en la línea de tiempo.
    await expect(page.getByRole("heading", { level: 2, name: "Formación" })).toBeVisible();
    await expect(page.getByText("Instituto Ficticio de Podología")).toBeVisible();
    await expect(page.getByText("2019").first()).toBeVisible();
  });

  test("la sección Archivos del legajo lista y permite subir con el contexto fijo", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    // Índice interno: las anclas saltan a cada sección de la ficha.
    const indice = page.getByRole("navigation", { name: "Secciones de la ficha" });
    await expect(indice.getByRole("link", { name: "Documentación" })).toBeVisible();
    await expect(indice.getByRole("link", { name: "Archivos" })).toBeVisible();

    await expect(
      page.getByRole("heading", { level: 2, name: "Archivos del legajo" }),
    ).toBeVisible();
    // Contexto en español, tamaño y fecha; «Ver archivo» abre el contenido en otra pestaña.
    await expect(page.getByText("Foto del profesional")).toBeVisible();
    await expect(page.getByText("Documentación del legajo").first()).toBeVisible();
    // `exact`: la línea de actividad también menciona el archivo («Archivo subido: …»).
    await expect(page.getByText("titulo-podologia.pdf", { exact: true })).toBeVisible();
    const verArchivo = page.getByRole("link", { name: "Ver archivo" }).first();
    await expect(verArchivo).toHaveAttribute("target", "_blank");
    await expect(verArchivo).toHaveAttribute("href", /\/api\/archivos\/[^/]+\/contenido/);

    // La subida va vinculada al legajo (contexto fijo, sin selector de ficha).
    await expect(page.getByRole("button", { name: "Subir archivo al legajo" })).toBeVisible();
    await expect(page.getByLabel("Contexto")).toHaveCount(0);
  });

  test("tesorería ve los archivos del legajo pero no el formulario de subida", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 2, name: "Archivos del legajo" }),
    ).toBeVisible();
    await expect(page.getByText("titulo-podologia.pdf", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Subir archivo al legajo" })).toHaveCount(0);
  });

  test("presidencia también ve los datos personales", async ({ page, context }) => {
    await ingresarComo(context, "presidencia");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Datos personales", { exact: true })).toBeVisible();
    await expect(page.getByText("00.000.001")).toBeVisible();
  });

  test("tesorería no ve los datos personales ni sus valores en el HTML", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Ana Ejemplo" })).toBeVisible();
    await expect(page.getByText("Datos personales", { exact: true })).toHaveCount(0);
    const html = await page.content();
    expect(html).not.toContain("00.000.");
    expect(html).not.toContain("persona@ejemplo.invalid");
  });

  test("ante un error del servidor muestra el estado de error con Reintentar", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${ID_PROFESIONAL_CON_ERROR}`);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByText(
        "No pudimos cargar la ficha del legajo. Revise su conexión e intente de nuevo.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  });

  test("un legajo inexistente muestra el vacío con enlace de vuelta", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(999)}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("No encontramos ese legajo")).toBeVisible();
    await expect(page.getByRole("link", { name: "Volver a legajos" })).toBeVisible();
  });

  test("tesorería ve la ficha pero no el control de cambio de habilitación", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Ana Ejemplo" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cambiar habilitación" })).toHaveCount(0);
  });

  test("cambiar la habilitación exige confirmación y cancelar no cambia nada", async ({
    page,
    context,
  }, testInfo) => {
    await ingresarComo(context, "secretaria");
    const id = legajoExclusivo(testInfo, 0);
    await page.goto(`/panel/legajos/${id}`);
    await page.waitForLoadState("networkidle");

    const insignia = page.getByRole("heading", { level: 1 }).locator("..").locator("span").first();
    const estadoInicial = await insignia.textContent();

    // Cancelar no cambia nada.
    await page.getByRole("button", { name: "Cambiar habilitación" }).click();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByText("Habilitación actualizada.")).toHaveCount(0);

    // Confirmar aplica el cambio y lo anuncia.
    await page.getByRole("button", { name: "Cambiar habilitación" }).click();
    await expect(
      page.getByText(
        "El padrón público y la verificación del QR van a mostrar el nuevo estado en cuanto confirme.",
      ),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirmar cambio" }).click();

    await expect(page.getByText("Habilitación actualizada.")).toBeVisible();
    await expect(insignia).not.toHaveText(estadoInicial ?? "");
  });

  test("no tiene violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});
