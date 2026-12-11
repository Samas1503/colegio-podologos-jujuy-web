import { expect, test } from "@playwright/test";
import { ID_CONTENIDO_AUTORIDAD, ID_CURSO_ABIERTO } from "./api-simulada/datos.mjs";
import { URL_API_SIMULADA, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Panel de contenidos unificado en «Sitio público» (`/panel/sitio-publico`, etapa 3,
// H-3.5 a H-3.8 y H-3.11): pestañas por tipo en la URL, alta con vista previa, publicar,
// despublicar con confirmación, borrado lógico con restauración y validaciones del
// formulario. Las rutas viejas `/panel/cursos` y `/panel/portal` redirigen acá.
// Serial porque los tests mutan los mismos contenidos de la API simulada; los títulos
// llevan el nombre del proyecto para que los proyectos en paralelo no choquen entre sí.

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ request }) => {
  await request.post(`${URL_API_SIMULADA}/__simulado/reiniciar`);
});

test.describe("sitio público del panel", () => {
  test("la sección tiene las cuatro pestañas por tipo y marca la activa", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Sitio público" })).toBeVisible();
    const pestanas = page.getByRole("navigation", { name: "Tipo de contenido" });
    for (const nombre of ["Cursos", "Eventos", "Autoridades", "Legislación"]) {
      await expect(pestanas.getByRole("link", { name: nombre })).toBeVisible();
    }
    // Sin `?tipo=` la pestaña activa es Cursos y lista cursos.
    await expect(pestanas.getByRole("link", { name: "Cursos" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByText("Curso de pie diabético")).toBeVisible();
    await expect(page.getByText("Comisión directiva")).toHaveCount(0);
  });

  test("la pestaña viaja en la URL y las otras vistas conservan el tipo", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico");
    await page.waitForLoadState("networkidle");

    await page
      .getByRole("navigation", { name: "Tipo de contenido" })
      .getByRole("link", { name: "Legislación" })
      .click();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/panel\/sitio-publico\?tipo=legislacion/, {
      timeout: 20_000,
    });
    await expect(page.getByText("Ley 5784/13 del ejercicio de la podología")).toBeVisible();

    // «Ver eliminados» conserva la pestaña activa.
    await page.getByRole("link", { name: "Ver eliminados" }).click();
    await expect(page).toHaveURL(/tipo=legislacion/, { timeout: 20_000 });
    await expect(page).toHaveURL(/eliminados=1/, { timeout: 20_000 });
  });

  test("secretaría crea un curso borrador con vista previa y lo publica", async ({
    page,
    context,
    request,
  }, testInfo) => {
    const titulo = `Curso de prueba ${testInfo.project.name}`;
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/sitio-publico");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "Nuevo curso" }).click();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/panel\/sitio-publico\/nuevo\?tipo=curso/, {
      timeout: 20_000,
    });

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

    // «Volver al listado» conserva la pestaña de origen.
    await page.getByRole("link", { name: "Volver al listado" }).click();
    await expect(page).toHaveURL(/\/panel\/sitio-publico\?tipo=curso/, { timeout: 20_000 });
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
    await page.goto("/panel/sitio-publico");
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
    await page.goto("/panel/sitio-publico");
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
    await page.goto("/panel/sitio-publico/nuevo?tipo=curso");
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
    await page.goto("/panel/sitio-publico/nuevo?tipo=curso");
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

  test("la pestaña Autoridades lista autoridades y la edición cuelga del id", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico?tipo=autoridad");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Comisión directiva")).toBeVisible();
    const fila = page.getByRole("listitem").filter({ hasText: "Comisión directiva" });
    await fila.getByRole("link", { name: "Editar" }).click();
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(new RegExp(`/panel/sitio-publico/${ID_CONTENIDO_AUTORIDAD}`), {
      timeout: 20_000,
    });
    await expect(page.getByRole("heading", { level: 1, name: "Editar contenido" })).toBeVisible();
    // «Volver al listado» vuelve a la pestaña de la autoridad, no a Cursos.
    await page.getByRole("link", { name: "Volver al listado" }).click();
    await expect(page).toHaveURL(/\/panel\/sitio-publico\?tipo=autoridad/, { timeout: 20_000 });
  });

  test("las direcciones viejas redirigen a la sección unificada", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/cursos");
    await expect(page).toHaveURL(/\/panel\/sitio-publico\?tipo=curso/);

    await page.goto("/panel/portal");
    await expect(page).toHaveURL(/\/panel\/sitio-publico\?tipo=autoridad/);

    await page.goto("/panel/cursos/nuevo?tipo=evento");
    await expect(page).toHaveURL(/\/panel\/sitio-publico\/nuevo\?tipo=evento/);

    await page.goto(`/panel/cursos/${ID_CURSO_ABIERTO}`);
    await expect(page).toHaveURL(new RegExp(`/panel/sitio-publico/${ID_CURSO_ABIERTO}`));

    await page.goto("/panel/archivos");
    await expect(page).toHaveURL(/\/panel\/legajos$/);
  });

  test("tesorería no tiene permiso en el sitio público del panel", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");

    await page.goto("/panel/sitio-publico");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("accesibilidad en la lista y el formulario", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/sitio-publico");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);

    await page.goto("/panel/sitio-publico/nuevo?tipo=curso");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);

    await page.goto("/panel/sitio-publico?tipo=autoridad");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});
