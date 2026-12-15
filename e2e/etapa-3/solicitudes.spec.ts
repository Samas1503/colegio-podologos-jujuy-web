import { expect, test, type APIRequestContext } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad, URL_API_SIMULADA } from "../ayudantes";

// H-3.16 a H-3.18: bandeja interna de solicitudes de matriculación con resolución.

/**
 * Cada test que resuelve crea su propia solicitud por la vía pública: los proyectos
 * (celular, tablet, escritorio) corren en paralelo sobre la misma API simulada y no
 * pueden pisarse la misma solicitud sembrada. La clave de idempotencia es única.
 */
async function crearSolicitudPropia(request: APIRequestContext, nombre: string): Promise<string> {
  const respuesta = await request.post(
    `${URL_API_SIMULADA}/v1/publico/colegio-podologos-jujuy/solicitudes-matriculacion`,
    {
      data: {
        nombreCompleto: nombre,
        email: "creada-en-test@ejemplo.invalid",
        telefono: "+540000000077",
        documentos: [{ tipo: "Título habilitante" }],
      },
      headers: {
        "X-Tenant-Slug": "colegio-podologos-jujuy",
        "Idempotency-Key": `test-${crypto.randomUUID()}`,
      },
    },
  );
  expect(respuesta.status()).toBe(201);
  const cuerpo = await respuesta.json();
  return cuerpo.id as string;
}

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

  test("aprobar crea el legajo y la solicitud queda resuelta", async ({
    page,
    context,
    request,
  }, testInfo) => {
    const solicitudId = await crearSolicitudPropia(
      request,
      `Egresada Ficticia Aprobación ${testInfo.project.name}`,
    );
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/solicitudes-matriculacion/${solicitudId}`);
    await esperarCarga(page);

    // La matrícula va en el formulario y la aprobación confirma en diálogo (RN-3.15).
    // La matrícula es única por proyecto: la simulada la exige sin duplicados.
    const sufijo =
      { celular: "9101", tablet: "9102", escritorio: "9103" }[testInfo.project.name] ?? "9199";
    await page.getByLabel("Matrícula para el legajo").fill(`MP-${sufijo}`);
    await page.getByRole("button", { name: "Aprobar e iniciar el legajo" }).click();
    await page.getByRole("button", { name: "Confirmar aprobación" }).click();

    await expect(
      page.getByText("Solicitud aprobada. El legajo quedó creado en estado pendiente."),
    ).toBeVisible({
      timeout: 15_000,
    });
  });

  test("observar exige un motivo", async ({ page, context, request }, testInfo) => {
    // Una solicitud propia garantiza estado «nueva»: la sembrada puede quedar resuelta
    // por la corrida de otro proyecto en paralelo.
    const solicitudId = await crearSolicitudPropia(
      request,
      `Egresada Ficticia Observación ${testInfo.project.name}`,
    );
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/solicitudes-matriculacion/${solicitudId}`);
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
