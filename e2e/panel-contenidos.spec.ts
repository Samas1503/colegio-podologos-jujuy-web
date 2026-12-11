import { expect, test } from "@playwright/test";
import { ID_CURSO_ABIERTO } from "./api-simulada/datos.mjs";
import { URL_API_SIMULADA, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Panel de contenidos (etapa 3, H-3.5 a H-3.8 y H-3.11): alta con vista previa, publicar,
// despublicar con confirmación, borrado lógico con restauración y validaciones del formulario.
// Serial porque los tests mutan los mismos contenidos de la API simulada; los títulos llevan
// el nombre del proyecto para que los proyectos en paralelo no choquen entre sí.

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ request }) => {
  await request.post(`${URL_API_SIMULADA}/__simulado/reiniciar`);
});

test.describe("panel de contenidos", () => {
  test("secretaría crea un curso borrador con vista previa y lo publica", async ({
    page,
    context,
    request,
  }, testInfo) => {
    const titulo = `Curso de prueba ${testInfo.project.name}`;
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1, name: "Cursos y eventos" })).toBeVisible();

    await expect(page.getByText("Publicados")).toBeVisible();
    await page.getByRole("link", { name: "Nuevo curso o evento" }).click();
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Título").fill(titulo);
    await page.getByLabel(/Cuerpo/).fill("Contenido con **negrita** de prueba.");

    // Vista previa con el mismo renderizador público: la negrita se renderiza, no escribe nada.
    await page.getByRole("button", { name: "Ver vista previa" }).click();
    const vistaPrevia = page.getByTestId("vista-previa");
    await expect(vistaPrevia.getByRole("heading", { name: titulo })).toBeVisible();
    await expect(vistaPrevia.locator("strong", { hasText: "negrita" })).toBeVisible();

    // Guardar como borrador: no aparece en el público.
    await page.getByRole("button", { name: "Guardar borrador" }).click();
    await expect(page.getByText("Borrador guardado.")).toBeVisible();

    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");
    const fila = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(fila).toBeVisible();
    await expect(fila.getByText("Borrador")).toBeVisible();

    // Publicar desde el listado: feedback y verificación en la API pública simulada.
    await fila.getByRole("button", { name: "Publicar" }).click();
    await expect(page.getByText("Curso publicado.")).toBeVisible();

    const respuesta = await request.get(
      `${URL_API_SIMULADA}/v1/publico/colegio-podologos-jujuy/contenidos?tipo=curso`,
    );
    expect(respuesta.ok()).toBe(true);
    const cuerpo = await respuesta.json();
    expect(cuerpo.datos.some((c: { titulo: string }) => c.titulo === titulo)).toBe(true);
  });

  test("despublicar pide confirmación y explica que deja de verse", async ({
    page,
    context,
    request,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");

    const fila = page.getByRole("listitem").filter({ hasText: "Curso de pie diabético" });
    await expect(fila.getByText("Publicado")).toBeVisible();
    await fila.getByRole("button", { name: "Despublicar" }).click();

    const dialogo = page.getByRole("alertdialog");
    await expect(dialogo).toBeVisible();
    await expect(
      dialogo.getByText(
        "Deja de verse en el sitio público. Puede volver a publicarlo cuando quiera.",
      ),
    ).toBeVisible();
    await dialogo.getByRole("button", { name: "Despublicar" }).click();
    await expect(page.getByText("Contenido despublicado.")).toBeVisible();

    // El detalle público del contenido despublicado devuelve 404 uniforme.
    const detalle = await request.get(
      `${URL_API_SIMULADA}/v1/publico/colegio-podologos-jujuy/contenidos/${ID_CURSO_ABIERTO}`,
    );
    expect(detalle.status()).toBe(404);
  });

  test("eliminar es lógico, se ve en «Ver eliminados» y se puede restaurar", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");

    const fila = page.getByRole("listitem").filter({ hasText: "Taller de ortesis" });
    await fila.getByRole("button", { name: "Eliminar" }).click();

    const dialogo = page.getByRole("alertdialog");
    await expect(dialogo).toBeVisible();
    await expect(dialogo.getByText(/pueden restaurarlo/)).toBeVisible();
    await dialogo.getByRole("button", { name: "Eliminar" }).click();
    await expect(page.getByText("Contenido eliminado. Puede restaurarlo.")).toBeVisible();

    // Sale del listado de activos y aparece en «Ver eliminados» con acción Restaurar.
    await page.getByRole("link", { name: "Ver eliminados" }).click();
    await expect(page).toHaveURL(/eliminados=1/);
    const eliminado = page.getByRole("listitem").filter({ hasText: "Taller de ortesis" });
    await expect(eliminado).toBeVisible();
    await expect(eliminado.getByText("Eliminado")).toBeVisible();

    await eliminado.getByRole("button", { name: "Restaurar" }).click();
    await expect(page.getByText("Contenido restaurado.")).toBeVisible();
  });

  test("rechaza inicio posterior a fin con error visible", async ({ page, context }, testInfo) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/cursos/nuevo?tipo=curso");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Título").fill(`Curso fechas mal ${testInfo.project.name}`);
    await page.getByLabel("Inicio").fill("2026-03-10T18:00");
    await page.getByLabel("Fin").fill("2026-03-10T09:00");
    await page.getByRole("button", { name: "Guardar borrador" }).click();

    await expect(
      page.getByText("La fecha de inicio no puede ser posterior a la fecha de fin.").first(),
    ).toBeVisible();
  });

  test("rechaza cuerpo con etiqueta script", async ({ page, context }, testInfo) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/cursos/nuevo?tipo=curso");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Título").fill(`Curso html malo ${testInfo.project.name}`);
    await page.getByLabel(/Cuerpo/).fill("Texto <script>alert(1)</script> peligroso.");
    await page.getByRole("button", { name: "Guardar borrador" }).click();

    await expect(
      page
        .getByText("El cuerpo no puede incluir HTML peligroso (script, iframe o javascript:).")
        .first(),
    ).toBeVisible();
  });

  test("tesorería no tiene permiso en cursos ni en portal", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");

    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Sin permiso")).toBeVisible();

    await page.goto("/panel/portal");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("el portal lista autoridades y legislación", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/portal");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Autoridades y legislación" }),
    ).toBeVisible();
    await expect(page.getByText("Comisión directiva")).toBeVisible();
    await expect(page.getByText("Ley 5784/13 del ejercicio de la podología")).toBeVisible();
  });

  test("accesibilidad en la lista y el formulario", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/cursos");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);

    await page.goto("/panel/cursos/nuevo?tipo=curso");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);

    await page.goto("/panel/portal");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});
