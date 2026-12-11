import { expect, test } from "@playwright/test";
import { ID_CONTENIDO_BORRADOR, ID_CURSO_ABIERTO, ID_EVENTO } from "./api-simulada/datos.mjs";
import { revisarAccesibilidad } from "./ayudantes";

// Cursos y eventos públicos (etapa 3, H-3.9): listados con filtros en la URL y detalles.
// Datos ficticios de la API simulada: curso abierto (vigente, abierto a otras provincias),
// taller vigente sin apertura, curso terminado, borrador sin publicar y una jornada.

test.describe("cursos públicos", () => {
  test("muestra los cursos vigentes publicados y oculta terminados y borradores", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Cursos" })).toBeVisible();
    // Tarjetas de resumen: próximos, en curso y abiertos a otras provincias.
    await expect(page.getByText("Próximas")).toBeVisible();
    await expect(page.getByText("En curso")).toBeVisible();
    await expect(page.getByText("Abiertas a otras provincias")).toBeVisible();
    await expect(page.getByRole("link", { name: "Curso de pie diabético" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Taller de ortesis" })).toBeVisible();
    await expect(page.getByText("Curso terminado de prueba")).not.toBeVisible();
    await expect(page.getByText("Borrador sin publicar")).not.toBeVisible();
  });

  test("el calendario marca días con actividad y filtra el listado al elegir uno", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    // El curso abierto inicia dentro de 10 días (dato ficticio de la API simulada).
    const dia = new Intl.DateTimeFormat("en-CA", {
      day: "numeric",
      timeZone: "America/Argentina/Jujuy",
    }).format(new Date(Date.now() + 10 * 86400000));

    await page
      .getByRole("gridcell")
      .filter({ hasText: new RegExp(`^\\s*${dia}\\s*$`) })
      .first()
      .click();

    await expect(page.getByText("Mostrando actividades del")).toBeVisible();
    await expect(page.getByRole("link", { name: "Curso de pie diabético" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Taller de ortesis" })).not.toBeVisible();

    await page.getByRole("button", { name: "Ver todas" }).click();
    await expect(page.getByRole("link", { name: "Taller de ortesis" })).toBeVisible();
  });

  test("«Incluir terminados» agrega el curso terminado y deja vigentes=false en la URL", async ({
    page,
  }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Incluir terminados").check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("vigentes=false");
    await expect(page.getByRole("link", { name: "Curso terminado de prueba" })).toBeVisible();
  });

  test("«Solo abiertos a otras provincias» deja solo los cursos abiertos", async ({ page }) => {
    await page.goto("/cursos");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Solo abiertos a otras provincias").check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await page.waitForLoadState("networkidle");

    expect(page.url()).toContain("abiertoOtrasProvincias=true");
    await expect(page.getByRole("link", { name: "Curso de pie diabético" })).toBeVisible();
    await expect(page.getByText("Taller de ortesis")).not.toBeVisible();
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

    await page.goto(`/cursos/${ID_CURSO_ABIERTO}`);
    await page.waitForLoadState("networkidle");
    await revisarAccesibilidad(page);
  });
});

test.describe("eventos públicos", () => {
  test("muestra la jornada publicada", async ({ page }) => {
    await page.goto("/eventos");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Eventos" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Jornada provincial de podología" })).toBeVisible();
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
