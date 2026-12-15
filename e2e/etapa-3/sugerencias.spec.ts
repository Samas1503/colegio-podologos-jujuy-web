import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad, URL_API_SIMULADA } from "../ayudantes";

// Anexo de quejas y sugerencias: envío del profesional, bandeja de directivos y
// ausencia pública total (T-3Q.03).

test.describe("quejas y sugerencias", () => {
  test("el profesional envía una sugerencia y lee el aviso de cierre", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/sugerencias");
    await esperarCarga(page);

    await expect(
      page.getByRole("heading", { level: 1, name: /quejas y sugerencias/i }),
    ).toBeVisible();
    await expect(page.getByText("Tu nombre queda registrado en el envío.")).toBeVisible();
    await expect(page.getByText("No escribas datos de pacientes ni de terceros.")).toBeVisible();

    await page.getByRole("radio", { name: /Sugerencia/ }).check();
    await page
      .getByLabel("Escriba el texto")
      .fill("Sería útil tener el calendario anual completo de cursos.");
    await page.getByRole("button", { name: "Enviar" }).click();

    await expect(
      page.getByText(
        "Enviada. La comisión directiva la va a revisar. La respuesta llega por los canales institucionales del Colegio.",
      ),
    ).toBeVisible({ timeout: 15_000 });
    // El profesional no tiene casilla de lectura: su propio envío no se lista.
    await expect(page.getByText("Sería útil tener el calendario anual completo")).toHaveCount(0);
  });

  test("menos de 10 caracteres no envía", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/sugerencias");
    await page.getByRole("radio", { name: /Queja/ }).check();
    await page.getByLabel("Escriba el texto").fill("Corta");
    // H-3Q.1: con menos de 10 caracteres el botón no se habilita y el contador avisa el mínimo.
    await expect(page.getByRole("button", { name: "Enviar" })).toBeDisabled();
    await expect(page.getByText(/Escriba al menos 10 caracteres/)).toBeVisible();
  });

  test("presidencia ve la bandeja y responde una sugerencia", async ({
    page,
    context,
    request,
  }, testInfo) => {
    // Cada proyecto crea su propia sugerencia como profesional: las sembradas las
    // resolvería el primer proyecto en correr y los demás quedarían sin qué responder.
    const creacion = await request.post(`${URL_API_SIMULADA}/v1/sugerencias`, {
      data: {
        tipo: "sugerencia",
        texto: `Sugerencia creada en la corrida de ${testInfo.project.name}: numerar los casilleros.`,
      },
      headers: {
        Authorization: "Bearer simulado.profesional",
        "X-Tenant-Slug": "colegio-podologos-jujuy",
        "Content-Type": "application/json",
      },
    });
    expect(creacion.status()).toBe(201);
    const sugerencia = await creacion.json();

    await ingresarComo(context, "presidencia");
    await page.goto("/panel/sugerencias");
    await esperarCarga(page);

    await expect(
      page.getByRole("heading", { level: 1, name: /quejas y sugerencias/i }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: new RegExp(`numerar los casilleros`, "i") })
      .first()
      .click();

    await expect(page).toHaveURL(new RegExp(`/panel/sugerencias/${sugerencia.id}`));

    // La máquina de estados (RN-3Q.4): una sugerencia nueva se toma en revisión antes
    // de responder; la respuesta exige texto de 10 a 5000 y queda registrada.
    await page.getByRole("button", { name: "Tomar en revisión" }).click();
    await page.getByRole("button", { name: "Responder", exact: true }).click();
    const respuesta = page.getByLabel("Respuesta para el registro");
    await expect(respuesta).toBeVisible();
    await respuesta.fill("Gracias por avisar: ya corregimos el envío de circulares.");
    await page.getByRole("button", { name: "Guardar respuesta" }).click();
    await expect(page.getByText(/respondida|respuesta registrada/i)).toBeVisible({
      timeout: 15_000,
    });
  });

  test("secretaría no tiene la bandeja de sugerencias en el menú ni acceso", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sugerencias");
    await esperarCarga(page);
    await expect(page.getByText(/sin permiso/i)).toBeVisible();
  });

  test("T-3Q.03: ninguna ruta pública muestra enlaces ni datos de quejas y sugerencias", async ({
    page,
  }) => {
    for (const ruta of ["/", "/padron", "/verificar", "/cursos", "/eventos", "/autoridades"]) {
      await page.goto(ruta);
      await esperarCarga(page);
      await expect(page.getByRole("link", { name: /quejas|sugerencias/i })).toHaveCount(0);
      await expect(page.getByText(/última circular llegó/i)).toHaveCount(0);
    }
    // Las rutas internas no existen en público: piden ingreso, nunca muestran contenido.
    await page.goto("/panel/sugerencias");
    await expect(page).toHaveURL(/\/ingresar/);
  });

  test("el envío del profesional no tiene violaciones serias de accesibilidad", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/profesional/sugerencias");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
