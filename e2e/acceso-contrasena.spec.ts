import { expect, test, type TestInfo } from "@playwright/test";
import { esperarCarga, revisarAccesibilidad, URL_API_SIMULADA } from "./ayudantes";

// Flujo real de ingreso con identificador (username, DNI o correo) + contraseña y la
// pantalla de primer ingreso (mantener o cambiar). La API simulada tiene un usuario con
// contraseña por proyecto, como los legajos exclusivos, porque los proyectos corren en
// paralelo y estos tests mutan contraseña y marca. Datos 100 % ficticios.

const CLAVE_POR_PROYECTO: Record<string, string> = {
  celular: "contrasena-celular",
  tablet: "contrasena-tablet",
  escritorio: "contrasena-escritorio",
};

function accesoDe(testInfo: TestInfo) {
  const clave = CLAVE_POR_PROYECTO[testInfo.project.name] ?? CLAVE_POR_PROYECTO.celular;
  const indice = ["celular", "tablet", "escritorio"].indexOf(
    Object.keys(CLAVE_POR_PROYECTO).find((k) => CLAVE_POR_PROYECTO[k] === clave) ?? "celular",
  );
  return {
    clave,
    username: `marioficticio${indice + 1}`,
    dni: `9900000${indice + 1}`,
    correo: `ficticio${indice + 1}@ejemplo.invalid`,
    contrasenaInicial: "inicial1!",
    contrasenaNueva: `nueva-clave${indice + 1}!`,
  };
}

// Serial dentro del archivo: los tests comparten el usuario de contraseña de su
// proyecto (lo mutan: cambio de clave y marca) y con fullyParallel correrían a la vez.
test.describe.configure({ mode: "serial" });

test.describe("ingreso con identificador y contraseña", () => {
  test.beforeEach(async ({ request }, testInfo) => {
    const { clave } = accesoDe(testInfo);
    const respuesta = await request.post(`${URL_API_SIMULADA}/__simulado/reiniciar-acceso`, {
      data: { clave },
    });
    expect(respuesta.status()).toBe(204);
  });

  async function completarIngreso(
    page: import("@playwright/test").Page,
    identificador: string,
    contrasena: string,
  ) {
    await page.goto("/ingresar");
    await page.getByLabel("Usuario, DNI o correo").fill(identificador);
    await page.getByLabel("Contraseña", { exact: true }).fill(contrasena);
    await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  }

  test("con credenciales incorrectas avisa sin revelar cuál falló", async ({ page }, testInfo) => {
    const acceso = accesoDe(testInfo);
    await completarIngreso(page, acceso.username, "incorrecta1!");
    await expect(page).toHaveURL(/\/ingresar/);
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "El identificador o la contraseña no son correctos." }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("el primer ingreso ofrece mantener o cambiar, y mantener lleva a la zona", async ({
    page,
  }, testInfo) => {
    const acceso = accesoDe(testInfo);
    await completarIngreso(page, acceso.username, acceso.contrasenaInicial);

    await expect(page).toHaveURL(/\/primer-ingreso/);
    await expect(page.getByRole("heading", { level: 1, name: "Su primer ingreso" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Mantener mi contraseña actual" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Quiero cambiarla ahora" })).toBeVisible();
    await revisarAccesibilidad(page);

    await page.getByRole("button", { name: "Mantener mi contraseña actual" }).click();
    await esperarCarga(page);
    await expect(page).toHaveURL(/\/panel/);

    // La marca quedó resuelta: la pantalla de primer ingreso ya no corresponde.
    await page.goto("/primer-ingreso");
    await esperarCarga(page);
    await expect(page).toHaveURL(/\/panel/);
  });

  test("cambiarla valida la composición, y después se ingresa por DNI con la nueva", async ({
    page,
  }, testInfo) => {
    const acceso = accesoDe(testInfo);
    await completarIngreso(page, acceso.username, acceso.contrasenaInicial);
    await expect(page).toHaveURL(/\/primer-ingreso/);

    await page.getByRole("button", { name: "Quiero cambiarla ahora" }).click();

    // Débil: el aviso sale sin salir de la pantalla.
    await page.getByLabel("Contraseña actual").fill(acceso.contrasenaInicial);
    await page.getByLabel("Contraseña nueva", { exact: true }).fill("corta");
    await page.getByLabel("Repita la contraseña nueva").fill("corta");
    await page.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "al menos 8 caracteres" })).toBeVisible({
      timeout: 15_000,
    });

    // Confirmación distinta. El formulario se resetea tras cada envío: hay que
    // completar los tres campos de nuevo, como haría la persona usuaria.
    await page.getByLabel("Contraseña actual").fill(acceso.contrasenaInicial);
    await page.getByLabel("Contraseña nueva", { exact: true }).fill(acceso.contrasenaNueva);
    await page.getByLabel("Repita la contraseña nueva").fill("otra-clave9!");
    await page.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "no coincide" })).toBeVisible({
      timeout: 15_000,
    });

    // Correcta: vuelve a la zona y la marca queda resuelta.
    await page.getByLabel("Contraseña actual").fill(acceso.contrasenaInicial);
    await page.getByLabel("Contraseña nueva", { exact: true }).fill(acceso.contrasenaNueva);
    await page.getByLabel("Repita la contraseña nueva").fill(acceso.contrasenaNueva);
    await page.getByRole("button", { name: "Cambiar contraseña" }).click();
    await esperarCarga(page);
    await expect(page).toHaveURL(/\/panel/);

    // La contraseña inicial ya no sirve y la nueva entra por DNI, sin primer ingreso.
    await completarIngreso(page, acceso.dni, acceso.contrasenaInicial);
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "El identificador o la contraseña no son correctos." }),
    ).toBeVisible({ timeout: 15_000 });
    await completarIngreso(page, acceso.dni, acceso.contrasenaNueva);
    await esperarCarga(page);
    await expect(page).toHaveURL(/\/panel/);
  });

  test("también se puede ingresar con el correo", async ({ page }, testInfo) => {
    const acceso = accesoDe(testInfo);
    await completarIngreso(page, acceso.correo, acceso.contrasenaInicial);
    await expect(page).toHaveURL(/\/primer-ingreso/);
  });
});
