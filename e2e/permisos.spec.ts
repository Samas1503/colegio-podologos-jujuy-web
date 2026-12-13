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
        // No se espera `networkidle`: en CI el servidor con carga nunca llega a «sin
        // red» aunque la página ya esté renderizada, y las aserciones ya esperan.
        if (esperado === "ingreso") {
          await expect(page).toHaveURL(/\/ingresar\?.*volver=/, {
            timeout: 20_000,
          });
        } else if (esperado === "sin-permiso") {
          // Igual que el h1: tras un redirect el aviso vive en un Suspense que tarda.
          await expect(page.getByText("Sin permiso").first()).toBeVisible({
            timeout: 20_000,
          });
        } else {
          // Las direcciones viejas suman un redirect y las páginas de destino cargan
          // varios datos en Suspense: el h1 puede tardar más que los 5s por defecto.
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
            timeout: 20_000,
          });
          await expect(page.getByText("Sin permiso")).toHaveCount(0);
        }
      });
    }
  }
});
