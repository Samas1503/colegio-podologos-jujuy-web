import { expect, test } from "@playwright/test";
import { ingresarComo } from "./ayudantes";
import { MATRIZ_RUTAS_ROLES, USUARIOS_MATRIZ } from "./matriz-rutas-roles";

// Recorre la matriz de rutas × roles completa (e2e/matriz-rutas-roles.ts): un test por
// combinación. Solo corre en escritorio para no multiplicar cientos de navegaciones por
// tres proyectos; el acceso no depende del viewport. La interfaz oculta y el backend decide
// (401/403): acá se verifica la parte de la interfaz contra la API simulada.

test.describe("matriz de rutas y roles", () => {
  for (const fila of MATRIZ_RUTAS_ROLES) {
    for (const usuario of USUARIOS_MATRIZ) {
      const esperado = fila.esperado[usuario];
      test(`${fila.nombre} (${fila.ruta}) × ${usuario} → ${esperado}`, async ({
        page,
        context,
      }, testInfo) => {
        test.skip(testInfo.project.name !== "escritorio", "solo escritorio");

        if (usuario !== "sin-sesion") {
          await ingresarComo(context, usuario);
        }
        await page.goto(fila.ruta);
        await page.waitForLoadState("networkidle");

        if (esperado === "ingreso") {
          await expect(page).toHaveURL(/\/ingresar\?.*volver=/);
        } else if (esperado === "sin-permiso") {
          await expect(page.getByText("Sin permiso").first()).toBeVisible();
        } else {
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          await expect(page.getByText("Sin permiso")).toHaveCount(0);
        }
      });
    }
  }
});
