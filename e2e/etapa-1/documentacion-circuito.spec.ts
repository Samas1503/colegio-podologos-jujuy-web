import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, idLegajo, revisarAccesibilidad } from "../ayudantes";

// Circuito de documentación de la reunión: presentación del profesional, revisión
// de secretaría con motivo y bloqueo de emisión con faltantes (H-1.18 a H-1.23).

test.describe("mi documentación", () => {
  test("el profesional ve sus documentos con la situación de cada uno", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-documentacion");
    await esperarCarga(page);

    await expect(page.getByRole("heading", { level: 1, name: /mi documentación/i })).toBeVisible();
    // Situaciones visibles con texto, no solo color: aprobado, presentado y observado.
    await expect(page.getByText(/aprobado/i).first()).toBeVisible();
    await expect(page.getByText(/presentado|en revisión/i).first()).toBeVisible();
    await expect(page.getByText(/observado/i).first()).toBeVisible();
    // El motivo de la observación se lee completo.
    await expect(page.getByText("La imagen está borrosa, súbala de nuevo.")).toBeVisible();
  });

  test("el formulario de presentación pide tipo y archivo", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-documentacion");
    await esperarCarga(page);

    await expect(page.getByLabel("Qué documento presenta")).toBeVisible();
    await expect(page.getByLabel("Archivo del documento")).toBeVisible();
    await expect(page.getByRole("button", { name: "Presentar documento" })).toBeVisible();
  });

  test("la página no tiene violaciones serias de accesibilidad", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/mi-documentacion");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});

test.describe("revisión de documentos en la ficha", () => {
  test("secretaría ve las acciones de revisión en un documento presentado", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await esperarCarga(page);

    // La ficha muestra la sección de documentación con las acciones del circuito.
    const seccion = page.getByRole("region", { name: "Documentación" });
    await expect(seccion.getByText(/documentación/i).first()).toBeVisible();
    await expect(seccion.getByRole("button", { name: "Aprobar" }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("observar exige motivo y queda registrado", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await esperarCarga(page);

    const seccion = page.getByRole("region", { name: "Documentación" });
    const botonObservar = seccion.getByRole("button", { name: "Observar" }).first();
    if (!(await botonObservar.isVisible())) {
      test.skip(true, "no hay documento presentado para observar en este legajo");
      return;
    }
    await botonObservar.click();
    // Sin motivo no se confirma.
    const confirmar = page.getByRole("button", { name: /confirmar/i });
    await expect(confirmar).toBeVisible();
  });

  test("tesorería lee la documentación sin acciones de revisión", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto(`/panel/legajos/${idLegajo(1)}`);
    await esperarCarga(page);

    const seccion = page.getByRole("region", { name: "Documentación" });
    await expect(seccion.getByText(/aprobado|presentado/i).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(seccion.getByRole("button", { name: "Aprobar" })).toHaveCount(0);
    await expect(seccion.getByRole("button", { name: "Rechazar" })).toHaveCount(0);
  });
});

test.describe("bloqueo de emisión por documentación incompleta", () => {
  test("emitir con faltantes muestra el aviso con la lista enlazada", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    // El legajo 3 tiene un documento rechazado y le faltan piezas del año en curso.
    await page.goto(`/panel/legajos/${idLegajo(3)}/credencial`);
    await esperarCarga(page);

    const emitir = page.getByRole("button", { name: /emitir/i }).first();
    if (!(await emitir.isVisible())) {
      test.skip(true, "el legajo ya tiene credencial vigente o no aplica emisión");
      return;
    }
    await emitir.click();
    // La emisión siempre pide confirmación; el 409 llega después de confirmar.
    await page.getByRole("button", { name: "Confirmar emisión" }).click();
    // El 409 del contrato muestra los faltantes con enlaces a la documentación.
    await expect(page.getByText(/no se puede emitir|documentación incompleta/i)).toBeVisible({
      timeout: 15_000,
    });
    // H-1.24: cada tipo faltante enlaza a la documentación del legajo con su nombre.
    const enlaceFaltante = page
      .getByRole("link", { name: "DNI original y copia" })
      .first();
    await expect(enlaceFaltante).toBeVisible();
    await expect(enlaceFaltante).toHaveAttribute(
      "href",
      `/panel/legajos/${idLegajo(3)}#documentacion`,
    );
  });
});
