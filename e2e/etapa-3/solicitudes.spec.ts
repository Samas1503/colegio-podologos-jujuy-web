import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad } from "../ayudantes";

// H-3.16 a H-3.18: bandeja interna de solicitudes de matriculación con resolución.

test.describe("solicitudes de matriculación internas", () => {
  test("secretaría ve la bandeja sin contacto en las filas", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/solicitudes-matriculacion");
    await esperarCarga(page);

    await expect(
      page.getByRole("heading", { level: 1, name: /solicitudes de matriculación/i }),
    ).toBeVisible();
    await expect(page.getByText("Egresada Ficticia Nueva")).toBeVisible();
    // RN de la bandeja: el contacto no se muestra en filas, solo en el detalle.
    await expect(page.getByText("egresada@ejemplo.invalid")).toHaveCount(0);
    await expect(page.getByText("+540000000001")).toHaveCount(0);
  });

  test("el detalle muestra contacto y documentos declarados", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/solicitudes-matriculacion");
    await esperarCarga(page);
    await page
      .getByRole("link", { name: /Egresada Ficticia Nueva/ })
      .first()
      .click();

    await expect(page).toHaveURL(/\/panel\/solicitudes-matriculacion\//);
    await expect(page.getByText("egresada@ejemplo.invalid")).toBeVisible();
    await expect(page.getByText(/Título habilitante original y copia autenticada/)).toBeVisible();
  });

  test("aprobar crea el legajo y la solicitud queda resuelta", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/solicitudes-matriculacion/a0000000-0000-4000-8000-000000000001");
    await esperarCarga(page);

    // La matrícula va en el formulario y la aprobación confirma en diálogo (RN-3.15).
    await page.getByLabel("Matrícula para el legajo").fill("MP-9001");
    await page.getByRole("button", { name: "Aprobar e iniciar el legajo" }).click();
    await page.getByRole("button", { name: "Confirmar aprobación" }).click();

    await expect(
      page.getByText("Solicitud aprobada. El legajo quedó creado en estado pendiente."),
    ).toBeVisible({
      timeout: 15_000,
    });
  });

  test("observar exige un motivo", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/solicitudes-matriculacion/a0000000-0000-4000-8000-000000000001");
    await esperarCarga(page);

    // Observar sin motivo no envía: el error aparece junto al campo.
    await page.getByRole("button", { name: "Observar y pedir correcciones" }).click();
    await expect(page.getByText("Escriba el motivo para contactar a la persona.")).toBeVisible();
  });

  test("tesorería no tiene acceso a la bandeja", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel/solicitudes-matriculacion");
    await esperarCarga(page);
    await expect(page.getByText(/sin permiso/i)).toBeVisible();
  });

  test("la bandeja no tiene violaciones serias de accesibilidad", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/solicitudes-matriculacion");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
