import { expect, test, type Page } from "@playwright/test";
import { ingresarComo, revisarAccesibilidad } from "./ayudantes";
import { USUARIOS } from "./api-simulada/datos.mjs";

/**
 * Los proyectos comparten la API simulada. Para no pisarse, cada proyecto valida un
 * pendiente distinto: celular usa «Registro Pendiente 1» y escritorio «Registro Pendiente 3».
 * Las cuentas de presidencia y secretaría sirven como objetivos separados para roles.
 */
function filasVisibles(page: Page, esCelular: boolean) {
  return esCelular
    ? page.getByRole("list", { name: "Lista de usuarios" }).getByRole("listitem")
    : page.locator("tbody tr");
}

/** Ubica la variante visible de una fila por el UUID fijo del usuario dev. */
function filaPorUsuario(page: Page, esCelular: boolean, usuarioId: string) {
  const selector = `[data-usuario-id="${usuarioId}"]`;
  return esCelular
    ? page.getByRole("list", { name: "Lista de usuarios" }).locator(selector)
    : page.locator("tbody").locator(selector);
}

test.describe("administración de usuarios", () => {
  test("secretaría ve los tres pendientes, valida uno y no puede asignar roles", async ({
    page,
    context,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    const nombrePendiente = esCelular ? "Registro Pendiente 1" : "Registro Pendiente 3";
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/usuarios");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Usuarios de la institución" }),
    ).toBeVisible();
    // El proyecto paralelo puede validar su propio pendiente antes de que esta
    // copia termine de cargar: el total visible es 2 o 3. Lo invariante es que
    // «Registro Pendiente 2» (nadie lo valida) y el objetivo propio están.
    const filas = filasVisibles(page, esCelular);
    await expect(filas.filter({ hasText: "Registro Pendiente 2" })).toHaveCount(1);
    await expect(filas.filter({ hasText: nombrePendiente })).toHaveCount(1);
    expect(await filas.count()).toBeGreaterThanOrEqual(2);

    const filaPendiente = filas.filter({ hasText: nombrePendiente }).first();
    await filaPendiente.getByRole("button", { name: "Validar" }).click();
    await expect(
      page.getByText(/La cuenta podrá ingresar con los roles que se le asignen/),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirmar validación" }).click();
    await expect(filas.filter({ hasText: nombrePendiente })).toHaveCount(0);

    await page.goto("/panel/usuarios?estadoRegistro=validado");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("button", { name: "Asignar rol" })).toHaveCount(0);
  });

  test("administrador de la institución asigna tesorería a una cuenta validada y la retira", async ({
    page,
    context,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    // Objetivos distintos por proyecto para que las mutaciones no compitan entre sí.
    const usuarioObjetivo = esCelular ? USUARIOS.presidencia : USUARIOS.secretaria;
    await ingresarComo(context, "administrador-institucion");
    await page.goto("/panel/usuarios?estadoRegistro=validado");
    await page.waitForLoadState("networkidle");

    const fila = filaPorUsuario(page, esCelular, usuarioObjetivo.userId);
    await expect(fila).toBeVisible();

    // Si una repetición del test quedó a mitad de camino, primero retira tesorería.
    const retiroPrevio = fila.getByRole("button", { name: /^Retirar tesorería$/ });
    if ((await retiroPrevio.count()) > 0) {
      await retiroPrevio.click();
      await page.getByRole("button", { name: "Confirmar retiro" }).click();
      await expect(retiroPrevio).toHaveCount(0);
    }

    await fila.getByLabel("Rol para asignar").selectOption("tesoreria");
    await fila.getByRole("button", { name: "Asignar rol" }).click();
    const botonRetirar = fila.getByRole("button", { name: /^Retirar tesorería$/ });
    await expect(botonRetirar).toBeVisible();

    await botonRetirar.click();
    await expect(
      page.getByText(/El retiro queda registrado y el rol se puede volver a asignar/),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirmar retiro" }).click();
    await expect(fila.getByText(/Rol «tesorería» retirado/)).toBeVisible();
    await expect(botonRetirar).toHaveCount(0);
  });

  test("administrador de la institución no ve acciones de roles sobre su propia cuenta", async ({
    page,
    context,
  }, testInfo) => {
    const esCelular = testInfo.project.name === "celular";
    await ingresarComo(context, "administrador-institucion");
    await page.goto("/panel/usuarios?estadoRegistro=validado");
    await page.waitForLoadState("networkidle");

    const filaPropia = filaPorUsuario(
      page,
      esCelular,
      USUARIOS["administrador-institucion"].userId,
    );
    await expect(filaPropia).toBeVisible();
    await expect(filaPropia).toContainText("No puede cambiar sus propios roles.");
    await expect(filaPropia.getByRole("button", { name: "Asignar rol" })).toHaveCount(0);
    await expect(filaPropia.getByRole("button", { name: /^Retirar / })).toHaveCount(0);
  });

  test("tesorería no tiene permiso para administrar usuarios", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel/usuarios");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("un profesional queda excluido por la guardia del panel", async ({ page, context }) => {
    await ingresarComo(context, "profesional");
    await page.goto("/panel/usuarios");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
  });

  test("la pantalla no tiene violaciones de accesibilidad serias", async ({ page, context }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/usuarios");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { level: 1, name: "Usuarios de la institución" }),
    ).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
