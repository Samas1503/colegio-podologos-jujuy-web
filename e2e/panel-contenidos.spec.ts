import { expect, test, type TestInfo } from "@playwright/test";
import { ID_CONTENIDO_AUTORIDAD, ID_CURSO_ABIERTO } from "./api-simulada/datos.mjs";
import { URL_API_SIMULADA, esperarCarga, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Panel de contenidos unificado en «Agenda de eventos» (`/panel/sitio-publico`, etapa 3,
// H-3.5 a H-3.8 y H-3.11): pestañas por tipo en la URL, alta con vista previa, publicar,
// despublicar con confirmación, borrado lógico con restauración y validaciones del
// formulario. Las rutas viejas `/panel/cursos` y `/panel/portal` redirigen acá.
// Serial porque los tests mutan los mismos contenidos de la API simulada; los títulos
// llevan el nombre del proyecto para que los proyectos en paralelo no choquen entre sí.

test.describe.configure({ mode: "serial" });

// Título único por proyecto, reintento y ejecución: la API simulada es compartida
// por todos los tests y proyectos, así un reintento o el proyecto vecino no choca
// con el contenido que este test creó (ni aparece dos veces en el listado).
function tituloUnico(base: string, testInfo: TestInfo) {
  return `${base} ${testInfo.project.name} r${testInfo.retry} ${Date.now().toString(36)}`;
}

// La API simulada se reinicia una sola vez por corrida en el proyecto
// `preparacion` (ver playwright.config.ts): ningún test la reinicia después, así
// el estado solo cambia por las mutaciones de los propios tests.
test.describe("sitio público del panel", () => {
  test("la sección tiene las cuatro pestañas por tipo y marca la activa", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);

    await expect(page.getByRole("heading", { level: 1, name: "Agenda de eventos" })).toBeVisible();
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
    await esperarCarga(page);

    await page
      .getByRole("navigation", { name: "Tipo de contenido" })
      .getByRole("link", { name: "Legislación" })
      .click();
    await esperarCarga(page);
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
    const titulo = tituloUnico("Curso de prueba", testInfo);
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);
    await page.getByRole("link", { name: "Nuevo curso" }).click();
    await esperarCarga(page);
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
    await esperarCarga(page);
    const fila = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(fila).toBeVisible();
    await expect(fila.getByText("Borrador")).toBeVisible();

    // Publicar desde el listado: feedback y verificación en la API pública simulada.
    await fila.getByRole("button", { name: "Publicar" }).click();
    await expect(page.getByText("Curso publicado.")).toBeVisible();

    // Publicado por la interfaz: aparece en el listado público de la API simulada.
    const enPublico = async () => {
      const r = await request.get(
        `${URL_API_SIMULADA}/v1/publico/colegio-podologos-jujuy/contenidos?tipo=curso`,
      );
      return r.ok() && (await r.json()).datos.some((c: { titulo: string }) => c.titulo === titulo);
    };
    await expect.poll(enPublico).toBe(true);
  });

  test("despublicar pide confirmación y explica que deja de verse", async ({
    page,
    context,
    request,
  }, testInfo) => {
    // El curso a despublicar se crea por API con el título del proyecto, así el
    // proyecto paralelo no muta la misma entidad.
    const titulo = tituloUnico("Curso a despublicar", testInfo);
    const auth = { Authorization: "Bearer simulado.secretaria" };
    const alta = await request.post(`${URL_API_SIMULADA}/v1/contenidos`, {
      headers: auth,
      data: { tipo: "curso", titulo, publicado: true },
    });
    expect(alta.ok()).toBe(true);
    const creadoId = (await alta.json()).id;
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);

    const fila = page.getByRole("listitem").filter({ hasText: titulo });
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
      `${URL_API_SIMULADA}/v1/publico/colegio-podologos-jujuy/contenidos/${creadoId}`,
    );
    expect(detalle.status()).toBe(404);
  });

  test("eliminar es lógico, se ve en «Ver eliminados» y se puede restaurar", async ({
    page,
    context,
    request,
  }, testInfo) => {
    // Igual que en despublicar: el curso se crea por API con el título del
    // proyecto para que el proyecto paralelo no toque la misma entidad.
    const titulo = tituloUnico("Curso a eliminar", testInfo);
    const auth = { Authorization: "Bearer simulado.secretaria" };
    const alta = await request.post(`${URL_API_SIMULADA}/v1/contenidos`, {
      headers: auth,
      data: { tipo: "curso", titulo, publicado: true },
    });
    expect(alta.ok()).toBe(true);
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);

    const fila = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(fila).toBeVisible();
    await fila.getByRole("button", { name: "Eliminar" }).click();

    const dialogo = page.getByRole("alertdialog");
    await expect(dialogo).toBeVisible();
    await expect(dialogo.getByText(/pueden restaurarlo/)).toBeVisible();
    await dialogo.getByRole("button", { name: "Eliminar" }).click();
    await expect(page.getByText("Contenido eliminado. Puede restaurarlo.")).toBeVisible();

    // Sale del listado de activos y aparece en «Ver eliminados» con acción Restaurar.
    await page.getByRole("link", { name: "Ver eliminados" }).click();
    await expect(page).toHaveURL(/eliminados=1/, { timeout: 20_000 });
    const eliminado = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(eliminado).toBeVisible();
    await expect(eliminado.getByText("Eliminado")).toBeVisible();

    await eliminado.getByRole("button", { name: "Restaurar" }).click();
    await expect(page.getByText("Contenido restaurado.")).toBeVisible();
  });

  test("rechaza inicio posterior a fin con error visible", async ({ page, context }, testInfo) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/sitio-publico/nuevo?tipo=curso");
    await esperarCarga(page);

    await page.getByLabel("Título").fill(tituloUnico("Curso fechas mal", testInfo));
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
    await esperarCarga(page);

    await page.getByLabel("Título").fill(tituloUnico("Curso html malo", testInfo));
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
    await esperarCarga(page);

    await expect(page.getByText("Comisión directiva")).toBeVisible();
    const fila = page.getByRole("listitem").filter({ hasText: "Comisión directiva" });
    await fila.getByRole("link", { name: "Editar" }).click();
    await esperarCarga(page);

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

  test("la edición de un curso muestra la sección Portada con la imagen actual", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/sitio-publico/${ID_CURSO_ABIERTO}`);
    await esperarCarga(page);

    // La sección «Portada» va después del formulario y solo en cursos y eventos.
    const seccion = page.getByRole("region", { name: "Portada" });
    await expect(seccion).toBeVisible();
    // El curso abierto ya tiene portada: se ve por el proxy autenticado de archivos.
    const imagen = seccion.getByRole("img", { name: "Portada actual" });
    await expect(imagen).toBeVisible();
    await expect(imagen).toHaveJSProperty("complete", true);
    expect(await imagen.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(seccion.getByRole("button", { name: "Reemplazar portada" })).toBeVisible();
  });

  test("la edición de una autoridad no muestra la sección Portada", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/sitio-publico/${ID_CONTENIDO_AUTORIDAD}`);
    await esperarCarga(page);

    await expect(page.getByRole("heading", { level: 1, name: "Editar contenido" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Portada" })).toHaveCount(0);
  });

  test("subir una portada la vincula al curso y queda visible", async ({
    page,
    context,
    request,
  }, testInfo) => {
    // Curso propio por proyecto (creado por API): el proyecto vecino no lo muta.
    const titulo = tituloUnico("Curso con portada", testInfo);
    const auth = { Authorization: "Bearer simulado.secretaria" };
    const alta = await request.post(`${URL_API_SIMULADA}/v1/contenidos`, {
      headers: auth,
      data: { tipo: "curso", titulo },
    });
    expect(alta.ok()).toBe(true);
    const creadoId = (await alta.json()).id;
    await ingresarComo(context, "secretaria");

    // PNG de 1 píxel generado en el test (no depende de archivos del repo).
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64",
    );

    await page.goto(`/panel/sitio-publico/${creadoId}`);
    await esperarCarga(page);
    const seccion = page.getByRole("region", { name: "Portada" });
    await expect(seccion.getByText("Todavía no tiene portada.")).toBeVisible();

    await seccion.getByLabel("Archivo").setInputFiles({
      name: "portada-taller.png",
      mimeType: "image/png",
      buffer: png,
    });
    const subida = page.waitForResponse(
      (r) => r.url().includes("/api/archivos") && r.request().method() === "POST",
    );
    await seccion.getByRole("button", { name: /portada/i }).click();
    await subida;
    await expect(page.getByText("Archivo subido correctamente.")).toBeVisible();
    const respuesta = await request.get(`${URL_API_SIMULADA}/v1/contenidos/${creadoId}`, {
      headers: auth,
    });
    const archivoId: string | null = respuesta.ok()
      ? ((await respuesta.json()).portada?.archivoId ?? null)
      : null;
    expect(archivoId).toBeTruthy();

    // Recargada la página, la sección muestra la portada nueva por el proxy autenticado.
    await page.reload();
    await esperarCarga(page);
    const imagen = seccion.getByRole("img", { name: "Portada actual" });
    await expect(imagen).toBeVisible({ timeout: 20_000 });
    await expect(imagen).toHaveAttribute("src", new RegExp(`/api/archivos/${archivoId}/contenido`));
    await expect(seccion.getByRole("button", { name: "Reemplazar portada" })).toBeVisible();
  });

  test("tesorería no tiene permiso en el sitio público del panel", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");

    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);
    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("accesibilidad en la lista y el formulario", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");

    await page.goto("/panel/sitio-publico");
    await esperarCarga(page);
    await revisarAccesibilidad(page);

    await page.goto("/panel/sitio-publico/nuevo?tipo=curso");
    await esperarCarga(page);
    await revisarAccesibilidad(page);

    await page.goto("/panel/sitio-publico?tipo=autoridad");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
