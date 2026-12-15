import { expect, test, type Page } from "@playwright/test";
import { esperarCarga, idLegajo, ingresarComo, revisarAccesibilidad } from "./ayudantes";

/** Filas visibles según el proyecto: tarjetas en celular, filas de tabla en escritorio. */
function filasVisibles(page: Page, esCelular: boolean) {
  return esCelular
    ? page.getByRole("list", { name: "Lista de legajos" }).getByRole("listitem")
    : page.locator("tbody tr");
}

test.describe("lista de legajos", () => {
  test("muestra 50 legajos y «Cargar más» agrega el resto hasta 60", async ({
    page,
    context,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await ingresarComo(context, "secretaria");
    // `q=MP-0` coincide por matrícula con los 60 legajos ficticios (MP-0001 a MP-0060) y
    // excluye los que crean otros tests en paralelo (MP-9x): el conteo no depende de ellos.
    await page.goto("/panel/legajos?q=MP-0");
    await esperarCarga(page);
    await expect(page.getByRole("heading", { level: 1, name: "Legajos" })).toBeVisible();
    if (esCelular) {
      // En celular se ven tarjetas y no hay tabla visible.
      await expect(page.getByRole("table")).toHaveCount(0);
    } else {
      await expect(page.getByRole("table")).toBeVisible();
    }
    await expect(filasVisibles(page, esCelular)).toHaveCount(50);
    await expect(page.getByText("Se muestran 50 legajos")).toBeVisible();

    await page.getByRole("button", { name: "Cargar más" }).click();
    await expect(filasVisibles(page, esCelular)).toHaveCount(60);
    await expect(page.getByText("Se muestran 60 legajos")).toBeVisible();
    // No queda cursor: el botón desaparece.
    await expect(page.getByRole("button", { name: "Cargar más" })).toHaveCount(0);
  });

  test("buscar por nombre actualiza la URL y muestra los resultados", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    await page.getByLabel("Buscar por nombre o matrícula").fill("ana");
    await page.getByRole("button", { name: "Buscar" }).click();
    await esperarCarga(page);
    expect(page.url()).toContain("q=ana");
    await expect(page.getByRole("link", { name: "Ana Ejemplo", exact: true })).toBeVisible();
    await expect(page.getByText(/para "ana"/)).toBeVisible();
  });

  test("la pestaña No habilitados queda en la URL y todas las filas coinciden", async ({
    page,
    context,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    const navEstado = page.getByRole("navigation", {
      name: "Estado de habilitación",
    });
    await navEstado.getByRole("link", { name: /No habilitados/ }).click();
    await expect(page).toHaveURL(/estadoHabilitacion=no_habilitado/);
    await esperarCarga(page);
    await expect(navEstado.getByRole("link", { name: /No habilitados/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const filas = filasVisibles(page, esCelular);
    const total = await filas.count();
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < total; i++) {
      await expect(filas.nth(i)).toContainText("No habilitado");
    }
    // El enlace para limpiar vuelve a la lista sin filtros.
    // Hay dos enlaces «Limpiar filtros» visibles (el de la barra de filtros y el del estado
    // vacío): cumplen la misma función, alcanza con que se vea el primero.
    await expect(page.getByRole("link", { name: "Limpiar filtros" }).first()).toBeVisible();
  });

  test("muestra las tarjetas de resumen del registro", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    const resumen = page.getByRole("region", { name: "Resumen de legajos" });
    await expect(resumen).toBeVisible();
    await expect(resumen.getByText("Total")).toBeVisible();
    await expect(resumen.getByText("Habilitados", { exact: true })).toBeVisible();
    await expect(resumen.getByText("No habilitados", { exact: true })).toBeVisible();
    await expect(resumen.getByText("Pendientes de revisión")).toBeVisible();
  });

  test("«Exportar CSV» confirma el aviso de datos personales y descarga con los filtros", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos?q=MP-0&estadoHabilitacion=habilitado");
    await esperarCarga(page);

    // RN-1.23: la exportación sale del endpoint auditado del backend y el aviso se
    // confirma antes de descargar; el archivo puede traer datos personales.
    await page.getByRole("button", { name: "Exportar CSV" }).click();
    await expect(page.getByText(/puede incluir datos personales/)).toBeVisible();
    await expect(page.getByText(/queda registrada/)).toBeVisible();
    await expect(page.getByText(/filtro actual/)).toBeVisible();

    const confirmar = page.getByRole("link", { name: "Confirmar descarga" });
    await expect(confirmar).toHaveAttribute(
      "href",
      "/api/legajos/csv?q=MP-0&estadoHabilitacion=habilitado",
    );
    await expect(confirmar).toHaveAttribute("download", "");
  });

  test("una búsqueda sin resultados muestra el estado vacío", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos?q=zzzz");
    await esperarCarga(page);
    await expect(
      page.getByText(
        "No hay legajos que coincidan con la búsqueda. Pruebe con otro nombre o matrícula.",
      ),
    ).toBeVisible();
    // Hay dos enlaces «Limpiar filtros» visibles (el de la barra de filtros y el del estado
    // vacío): cumplen la misma función, alcanza con que se vea el primero.
    await expect(page.getByRole("link", { name: "Limpiar filtros" }).first()).toBeVisible();
  });

  test("un error del servidor muestra el estado de error con Reintentar", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos?q=falla");
    await esperarCarga(page);
    await expect(
      page.getByText("No pudimos cargar los legajos. Revise su conexión e intente de nuevo."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  });

  test("un profesional no tiene permiso para ver la lista", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("tesorería puede ver la lista", async ({ page, context }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    await expect(filasVisibles(page, esCelular).first()).toBeVisible();
  });

  test("el enlace de una fila lleva a la ficha del legajo", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    // Ordenada por nombre, la primera fila es «Ana Ejemplo». La ficha hace varias
    // llamadas a la API y el dev server puede tardar en confirmar la navegación.
    await page.getByRole("link", { name: "Ana Ejemplo", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/panel/legajos/${idLegajo(1)}`), {
      timeout: 20_000,
    });
  });

  test("la lista no tiene violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos");
    await esperarCarga(page);
    await expect(page.getByText("Se muestran 50 legajos")).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
