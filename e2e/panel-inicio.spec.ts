import { expect, test } from "@playwright/test";
import { esperarCarga, ingresarComo, revisarAccesibilidad } from "./ayudantes";

// Inicio del panel como tablero: la API simulada devuelve `/v1/estadisticas` con
// las mismas compuertas por rol que el backend (cada bloque llega null sin el
// permiso de base) y la interfaz solo muestra los bloques presentes.
//
// Referencia de la simulada (`estadisticasDe` en e2e/api-simulada/servidor.mjs):
// - presidencia: todos los bloques.
// - secretaria: todo menos `actividad`.
// - tesoreria: solo `legajos` y `documentacion`.
// - administrador-institucion: solo `usuarios` y `actividad`.

const encabezado = (page: import("@playwright/test").Page, nombre: string | RegExp) =>
  page.getByRole("heading", { name: nombre });

test.describe("inicio del panel", () => {
  test("presidencia ve indicadores, gráficos y actividad", async ({ page, context }) => {
    await ingresarComo(context, "presidencia");
    await page.goto("/panel");
    await esperarCarga(page);
    await expect(page.getByRole("heading", { level: 1, name: "Panel del Colegio" })).toBeVisible();
    await expect(
      page.getByText(/Espacio de trabajo de Colegio de Podólogos de la Provincia de Jujuy/),
    ).toBeVisible();
    // La fecha de hoy queda visible en el encabezado.
    await expect(page.getByText(/\d{1,2} de \w+ de \d{4}/).first()).toBeVisible();

    // Las cuatro tarjetas indicadoras enlazan a su sección.
    const indicadores = page.getByRole("list", { name: "Indicadores principales" });
    await expect(indicadores.getByRole("link", { name: /Matriculados/ })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /Habilitados/ })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /documentación pendiente/i })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /Próximas actividades/ })).toBeVisible();

    // El panel operativo de la reunión (H-1.27): conteos y actividad reciente.
    await expect(encabezado(page, "Estado del padrón y la documentación")).toBeVisible();
    await expect(encabezado(page, "Actividad reciente")).toBeVisible();

    // Las secciones del tablero están presentes; «Especialidades» ya no existe en
    // ninguna superficie (RN-3.22).
    for (const titulo of [
      "Estado de la matrícula",
      "Documentación faltante por tipo",
      "Altas por año",
      "Localidades",
      "Credenciales",
      "Actividades por mes",
      "Usuarios de la institución",
      "Actividad de los últimos 30 días",
    ]) {
      await expect(encabezado(page, titulo)).toBeVisible();
    }
    await expect(encabezado(page, "Especialidades")).toHaveCount(0);

    // Actividad: movimientos recientes con acción legible, sin ids internos.
    await expect(page.getByText(/registros pendientes de validar/)).toBeVisible();
  });

  test("secretaria no ve el bloque de actividad", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel");
    await esperarCarga(page);
    await expect(encabezado(page, "Estado del padrón y la documentación")).toBeVisible();
    await expect(encabezado(page, "Estado de la matrícula")).toBeVisible();
    await expect(encabezado(page, "Usuarios de la institución")).toBeVisible();
    await expect(encabezado(page, "Actividad de los últimos 30 días")).toHaveCount(0);
    await expect(page.getByText("Movimientos recientes")).toHaveCount(0);
  });

  test("tesorería ve solo legajos y documentación", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel");
    await esperarCarga(page);
    // Indicadores: matriculados, habilitados y documentación pendiente; sin actividades.
    const indicadores = page.getByRole("list", { name: "Indicadores principales" });
    await expect(indicadores.getByRole("link", { name: /Matriculados/ })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /Habilitados/ })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /documentación pendiente/i })).toBeVisible();
    await expect(indicadores.getByRole("link", { name: /Próximas actividades/ })).toHaveCount(0);

    // Sin tarjetas operativas: tesorería no tiene `panel.leer` (H-1.27).
    await expect(encabezado(page, "Estado del padrón y la documentación")).toHaveCount(0);
    await expect(encabezado(page, "Actividad reciente")).toHaveCount(0);

    // Solo las secciones de legajos y documentación.
    await expect(encabezado(page, "Estado de la matrícula")).toBeVisible();
    await expect(encabezado(page, "Documentación faltante por tipo")).toBeVisible();
    await expect(encabezado(page, "Altas por año")).toBeVisible();
    await expect(encabezado(page, "Credenciales")).toHaveCount(0);
    await expect(encabezado(page, "Actividades por mes")).toHaveCount(0);
    await expect(encabezado(page, "Usuarios de la institución")).toHaveCount(0);
    await expect(encabezado(page, "Actividad de los últimos 30 días")).toHaveCount(0);
  });

  test("administrador de la institución ve usuarios y actividad, no legajos", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "administrador-institucion");
    await page.goto("/panel");
    await esperarCarga(page);
    await expect(encabezado(page, "Usuarios de la institución")).toBeVisible();
    await expect(encabezado(page, "Actividad de los últimos 30 días")).toBeVisible();
    await expect(encabezado(page, "Estado del padrón y la documentación")).toHaveCount(0);
    await expect(encabezado(page, "Estado de la matrícula")).toHaveCount(0);
    await expect(page.getByRole("list", { name: "Indicadores principales" })).toHaveCount(0);
  });

  test("la página no tiene violaciones serias de accesibilidad", async ({ page, context }) => {
    await ingresarComo(context, "presidencia");
    await page.goto("/panel");
    await esperarCarga(page);
    await expect(encabezado(page, "Actividad de los últimos 30 días")).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
