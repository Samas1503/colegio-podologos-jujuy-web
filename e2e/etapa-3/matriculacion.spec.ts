import { expect, test } from "@playwright/test";
import { esperarCarga, revisarAccesibilidad } from "../ayudantes";

// H-3.12 a H-3.15: formulario público de solicitud de matriculación contra la API simulada.

test.describe("solicitud de matriculación", () => {
  test("valida en el navegador y no sale ninguna llamada si hay errores", async ({ page }) => {
    await page.goto("/matricularme");
    await esperarCarga(page);

    let llamadas = 0;
    page.on("request", (pedido) => {
      if (pedido.url().includes("solicitudes-matriculacion")) llamadas += 1;
    });

    await page.getByRole("button", { name: "Enviar solicitud" }).click();

    await expect(page.getByText("Escriba su nombre completo")).toBeVisible();
    await expect(page.getByText("Revise los datos marcados")).toBeVisible();
    expect(llamadas).toBe(0);
  });

  test("el teléfono pide el código de país y la E.164 manda en cliente", async ({ page }) => {
    await page.goto("/matricularme");
    await page.getByLabel("Nombre completo").fill("Egresada Ficticia Prueba");
    await page.getByLabel("Correo electrónico").fill("prueba@ejemplo.invalid");
    await page.getByLabel("Teléfono", { exact: true }).fill("388123456");
    await page
      .getByLabel(/Tipo de documento/)
      .first()
      .fill("Título habilitante");

    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    // El cartel exacto de la validación E.164 del cliente (RN-3.13), no la ayuda del campo.
    await expect(
      page.getByText("Escriba el teléfono con el código de país. Ejemplo ficticio: +540000000000."),
    ).toBeVisible();
  });

  test("envío correcto muestra el éxito sin id ni seguimiento", async ({ page }) => {
    await page.goto("/matricularme");
    await page.getByLabel("Nombre completo").fill("Egresada Ficticia Prueba");
    await page.getByLabel("Correo electrónico").fill("prueba@ejemplo.invalid");
    await page.getByLabel("Teléfono", { exact: true }).fill("+540000000099");
    await page
      .getByLabel(/Tipo de documento/)
      .first()
      .fill("Título habilitante");

    await page.getByRole("button", { name: "Enviar solicitud" }).click();

    await expect(
      page.getByText("Recibimos su solicitud de matriculación", { exact: false }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/no tiene consulta de estado en línea/)).toBeVisible();
    // El éxito no expone el id de la solicitud ni un enlace de seguimiento.
    await expect(page.getByText(/[0-9a-f]{8}-[0-9a-f]{4}/)).toHaveCount(0);
  });

  test("reintento sin cambiar datos reutiliza la misma Idempotency-Key", async ({ page }) => {
    await page.goto("/matricularme");
    await esperarCarga(page);
    await page.getByLabel("Nombre completo").fill("Egresada Ficticia Clave");
    await page.getByLabel("Correo electrónico").fill("clave@ejemplo.invalid");
    await page.getByLabel("Teléfono", { exact: true }).fill("+540000000098");
    await page
      .getByLabel(/Tipo de documento/)
      .first()
      .fill("Título habilitante");

    const claves: string[] = [];
    await page.route("**/v1/publico/**/solicitudes-matriculacion", async (route) => {
      claves.push(route.request().headers()["idempotency-key"] ?? "");
      // Primer intento se cae como un corte de red; el segundo pasa a la simulada.
      if (claves.length === 1) await route.abort("connectionreset");
      else await route.continue();
    });

    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByText(/Revise su conexión|No pudimos enviar/)).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByText("Recibimos su solicitud de matriculación")).toBeVisible({
      timeout: 15_000,
    });

    expect(claves.length).toBe(2);
    expect(claves[0]).not.toBe("");
    expect(claves[1]).toBe(claves[0]);
  });

  test("editar un campo regenera la Idempotency-Key", async ({ page }) => {
    await page.goto("/matricularme");
    await esperarCarga(page);
    await page.getByLabel("Nombre completo").fill("Egresada Ficticia Otra");
    await page.getByLabel("Correo electrónico").fill("otra@ejemplo.invalid");
    await page.getByLabel("Teléfono", { exact: true }).fill("+540000000097");
    await page
      .getByLabel(/Tipo de documento/)
      .first()
      .fill("Título habilitante");

    const claves: string[] = [];
    await page.route("**/v1/publico/**/solicitudes-matriculacion", async (route) => {
      claves.push(route.request().headers()["idempotency-key"] ?? "");
      if (claves.length === 1) await route.abort("connectionreset");
      else await route.continue();
    });

    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByText(/Revise su conexión|No pudimos enviar/)).toBeVisible({
      timeout: 15_000,
    });

    await page.getByLabel("Correo electrónico").fill("otra2@ejemplo.invalid");
    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByText("Recibimos su solicitud de matriculación")).toBeVisible({
      timeout: 15_000,
    });

    expect(claves.length).toBe(2);
    expect(claves[1]).not.toBe(claves[0]);
  });

  test("no ofrece seguimiento público de la solicitud", async ({ page }) => {
    for (const ruta of ["/", "/matricularme", "/padron", "/verificar"]) {
      await page.goto(ruta);
      await esperarCarga(page);
      await expect(
        page.getByRole("link", { name: /consultar.*solicitud|seguimiento|estado de.*solicitud/i }),
      ).toHaveCount(0);
    }
  });

  test("la página no tiene violaciones serias de accesibilidad", async ({ page }) => {
    await page.goto("/matricularme");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
