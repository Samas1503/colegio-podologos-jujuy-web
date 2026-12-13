import { expect, test, type Page } from "@playwright/test";
import {
  ID_CONTENIDO_BORRADOR,
  ID_CURSO_ABIERTO,
  ID_CURSO_TALLER,
  ID_EVENTO,
} from "./api-simulada/datos.mjs";
import { revisarAccesibilidad } from "./ayudantes";

// Cursos y eventos públicos (etapa 3, H-3.9): cartelera con buscador en cliente,
// chips de estado, destacada, tarjetas con portada y panel lateral en escritorio.
// Los filtros de URL («Incluir terminados», «Solo abiertos a otras provincias»)
// siguen siendo un formulario GET. Datos ficticios de la API simulada: curso
// abierto con portada (vigente, abierto a otras provincias), taller vigente sin
// portada, curso terminado, borrador sin publicar y una jornada con portada.

/** El panel lateral y la selección sin navegar existen solo a 1024px o más (lg). */
function esEscritorio(page: Page) {
  return (page.viewportSize()?.width ?? 0) >= 1024;
}

const botonTarjeta = (page: Page, nombre: string | RegExp) =>
  page.getByRole("button", { name: nombre });

test.describe("cursos públicos", () => {
  test("muestra la cartelera con destacada y oculta terminados y borradores", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Cursos" })).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Buscar" })).toBeVisible();
    // Actividad destacada: la próxima más cercana (el curso abierto empieza antes).
    await expect(
      page.getByRole("heading", { level: 2, name: "Destacada" }),
    ).toBeVisible();
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();
    await expect(botonTarjeta(page, /Taller de ortesis/)).toBeVisible();
    await expect(page.getByText("Curso terminado de prueba")).not.toBeVisible();
    await expect(page.getByText("Borrador sin publicar")).not.toBeVisible();
  });

  test("el buscador filtra por título o descripción dentro de lo publicado", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await page.getByRole("searchbox", { name: "Buscar" }).fill("ortesis");
    await expect(botonTarjeta(page, /Taller de ortesis/)).toBeVisible();
    await expect(botonTarjeta(page, /Curso de pie diabético/)).not.toBeVisible();

    // Sin tildes ni mayúsculas: «pie diabetico» también encuentra el curso.
    await page.getByRole("searchbox", { name: "Buscar" }).fill("pie diabetico");
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();

    // La descripción también entra en la búsqueda («actualización» está en el cuerpo).
    await page.getByRole("searchbox", { name: "Buscar" }).fill("actualizacion");
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();

    // Sin coincidencias: mensaje y botón para volver a todo.
    await page.getByRole("searchbox", { name: "Buscar" }).fill("xyz ninguno");
    await expect(page.getByText("No hay actividades que coincidan.")).toBeVisible();
    await page.getByRole("button", { name: "Ver todas las actividades" }).click();
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();
  });

  test("los chips de estado refinan el listado en el cliente", async ({ page }) => {
    await page.goto("/cursos?vigentes=false");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: /^Terminadas \(/ }).click();
    await expect(botonTarjeta(page, /Curso terminado de prueba/)).toBeVisible();
    await expect(botonTarjeta(page, /Curso de pie diabético/)).not.toBeVisible();
    await expect(page.getByRole("heading", { name: "Destacada" })).not.toBeVisible();

    await page.getByRole("button", { name: /^Próximas \(/ }).click();
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();
    await expect(botonTarjeta(page, /Curso terminado de prueba/)).not.toBeVisible();
  });

  test("«Incluir terminados» agrega el curso terminado y deja vigentes=false en la URL", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    // El input del Checkbox de HeroUI está visualmente oculto: se toca el texto
    // de la etiqueta (el <label> lo envuelve y activa el input nativo).
    await page.getByText("Incluir terminados", { exact: true }).click();
    await expect(
      page.getByRole("checkbox", { name: "Incluir terminados" }),
    ).toBeChecked();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("vigentes=false");
    await expect(botonTarjeta(page, /Curso terminado de prueba/)).toBeVisible();
  });

  test("«Solo abiertos a otras provincias» deja solo los cursos abiertos", async ({ page }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await page.getByText("Solo abiertos a otras provincias", { exact: true }).click();
    await expect(
      page.getByRole("checkbox", { name: "Solo abiertos a otras provincias" }),
    ).toBeChecked();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("abiertoOtrasProvincias=true");
    await expect(botonTarjeta(page, /Curso de pie diabético/)).toBeVisible();
    await expect(page.getByText("Taller de ortesis")).not.toBeVisible();
  });

  test("en escritorio la tarjeta elige la actividad y el panel lateral muestra el resumen", async ({
    page,
  }) => {
    test.skip(!esEscritorio(page), "el panel lateral solo existe en escritorio");
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    const panel = page.getByRole("complementary", { name: "Resumen de la actividad elegida" });
    // La destacada queda elegida por defecto.
    await expect(panel.getByRole("heading", { name: "Curso de pie diabético" })).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "Agregar a mi calendario" }),
    ).toBeVisible();
    await expect(panel.getByRole("link", { name: "Ver detalle completo" })).toBeVisible();

    // Elegir otra tarjeta actualiza el panel sin navegar.
    await botonTarjeta(page, /Taller de ortesis/).click();
    await expect(panel.getByRole("heading", { name: "Taller de ortesis" })).toBeVisible();
    await expect(botonTarjeta(page, /Taller de ortesis/)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(page.url()).not.toContain(ID_CURSO_TALLER);

    // «Ver detalle completo» navega al detalle.
    await panel.getByRole("link", { name: "Ver detalle completo" }).click();
    await expect(page).toHaveURL(new RegExp(`/cursos/${ID_CURSO_TALLER}`), {
      timeout: 20_000,
    });
  });

  test("en pantallas chicas la tarjeta abre la página de detalle", async ({
    page,
  }) => {
    test.skip(esEscritorio(page), "solo en pantallas menores a 1024px");
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await botonTarjeta(page, /Curso de pie diabético/).first().click();
    await expect(page).toHaveURL(new RegExp(`/cursos/${ID_CURSO_ABIERTO}`), {
      timeout: 20_000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Curso de pie diabético" }),
    ).toBeVisible();
  });

  test("la tarjeta y el detalle muestran la portada real o la ilustrada de marca", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    // El curso abierto tiene portada en la API simulada: se ve por el proxy de mismo origen.
    const portadaReal = page.locator(
      `img[src="/api/publico/contenidos/${ID_CURSO_ABIERTO}/portada"]`,
    );
    await expect(portadaReal.first()).toBeVisible();
    await expect(portadaReal.first()).toHaveJSProperty("complete", true);
    expect(
      await portadaReal.first().evaluate((img: HTMLImageElement) => img.naturalWidth),
    ).toBeGreaterThan(0);

    // El taller no tiene portada: no hay <img> suyo, se ve la ilustrada de marca.
    const tarjetaTaller = page.getByRole("button", { name: /Taller de ortesis/ });
    await expect(tarjetaTaller.locator("img")).toHaveCount(0);

    // Detalle con portada real y detalle con la ilustrada.
    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");
    await expect(
      page.locator(`img[src="/api/publico/contenidos/${ID_CURSO_ABIERTO}/portada"]`),
    ).toBeVisible();

    await page.goto(`/cursos/${ID_CURSO_TALLER}`);
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("heading", { level: 1, name: "Taller de ortesis" }),
    ).toBeVisible();
    await expect(page.locator("article img")).toHaveCount(0);
  });

  test("«Agregar a mi calendario» descarga un .ics", async ({ page }) => {
    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");

    const descarga = page.waitForEvent("download");
    await page.getByRole("button", { name: "Agregar a mi calendario" }).click();
    expect((await descarga).suggestedFilename()).toMatch(/\.ics$/);
  });

  test("«Compartir» copia el enlace y lo confirma", async ({ page, context }) => {
    // Se anula navigator.share para probar el camino del portapapeles
    // (en Chrome de escritorio la hoja de compartir existe y no copia nada).
    await page.addInitScript(() => {
      Object.defineProperty(window.navigator, "share", {
        value: undefined,
        configurable: true,
      });
    });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Compartir" }).first().click();
    await expect(page.getByText("Enlace copiado.")).toBeVisible();
    const portapapeles = await page.evaluate(() => navigator.clipboard.readText());
    expect(portapapeles).toContain(`/cursos/${ID_CURSO_ABIERTO}`);
  });

  test("el detalle muestra el cuerpo con negrita renderizada y la insignia", async ({ page }) => {
    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Curso de pie diabético" }),
    ).toBeVisible();
    // Markdown renderizado: «ficticio» en negrita, sin asteriscos crudos.
    await expect(page.locator("strong", { hasText: "ficticio" })).toBeVisible();
    await expect(page.getByText("**ficticio**")).not.toBeVisible();
    await expect(page.getByText("Abierto a otras provincias")).toBeVisible();
    await expect(page.getByRole("link", { name: "Volver a cursos" })).toBeVisible();
  });

  test("un borrador muestra el vacío uniforme sin revelar que existe", async ({ page }) => {
    await page.goto(`/cursos/${ID_CONTENIDO_BORRADOR}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("No encontramos esa capacitación")).toBeVisible();
    await expect(page.getByText(/despublicada/)).toBeVisible();
    await expect(page.getByText("Borrador sin publicar")).not.toBeVisible();
  });

  test("un evento bajo /cursos muestra el mismo vacío uniforme", async ({ page }) => {
    await page.goto(`/cursos/${ID_EVENTO}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("No encontramos esa capacitación")).toBeVisible();
    await expect(page.getByRole("link", { name: "Volver a cursos" })).toBeVisible();
  });

  test("accesibilidad del listado y del detalle", async ({ page }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);

    // Con el panel lateral poblado también.
    if (esEscritorio(page)) {
      await botonTarjeta(page, /Taller de ortesis/).click();
      await revisarAccesibilidad(page);
    }

    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});

test.describe("eventos públicos", () => {
  test("muestra la jornada publicada con su portada", async ({ page }) => {
    await page.goto("/eventos");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Eventos" })).toBeVisible();
    await expect(
      botonTarjeta(page, /Jornada provincial de podología/),
    ).toBeVisible();
    await expect(
      page.locator(`img[src="/api/publico/contenidos/${ID_EVENTO}/portada"]`).first(),
    ).toBeVisible();
  });

  test("el detalle del evento incluye JSON-LD de tipo Event", async ({ page }) => {
    await page.goto(`/eventos/${ID_EVENTO}`);
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Jornada provincial de podología" }),
    ).toBeVisible();

    const jsonLd = page.locator('script[type="application/ld+json"]');
    await expect(jsonLd).toHaveCount(1);
    const contenido = await jsonLd.textContent();
    expect(contenido).toContain('"@type":"Event"');
    expect(contenido).toContain('"name":"Jornada provincial de podología"');
    expect(contenido).not.toContain("</");
  });

  test("accesibilidad del listado de eventos", async ({ page }) => {
    await page.goto("/eventos");
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});
