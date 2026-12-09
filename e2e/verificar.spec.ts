import { expect, test } from "@playwright/test";
import { TOKEN_HABILITADO, TOKEN_LIMITE, TOKEN_NO_HABILITADO } from "./api-simulada/datos.mjs";
import { URL_API_SIMULADA, revisarAccesibilidad } from "./ayudantes";

// Verificación pública del QR: sin sesión, la consulta sale del navegador directo a la API (P-42).

test.describe("verificación pública del QR", () => {
  test("un token habilitado muestra los cuatro campos y el sello", async ({ page }) => {
    await page.goto(`/verificar/${TOKEN_HABILITADO}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Verificación de matrícula");
    await expect(page.getByText("Habilitado", { exact: true })).toBeVisible();
    await expect(page.getByText("Ana Ejemplo")).toBeVisible();
    await expect(page.getByText("MP-0001")).toBeVisible();
    // El nombre del Colegio también está en el encabezado y el pie: se acota al contenido.
    await expect(
      page.locator("#contenido").getByText("Colegio de Podólogos de la Provincia de Jujuy"),
    ).toBeVisible();
    await expect(page.getByText(/Consultado el/)).toBeVisible();
  });

  test("un token no habilitado muestra el sello correspondiente", async ({ page }) => {
    await page.goto(`/verificar/${TOKEN_NO_HABILITADO}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("No habilitado", { exact: true })).toBeVisible();
  });

  test("un token desconocido con formato válido informa credencial no válida", async ({ page }) => {
    const desconocido = "z".repeat(43);
    await page.goto(`/verificar/${desconocido}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/no es válida/)).toBeVisible();
  });

  test("un token mal formado informa no válida sin consultar la API", async ({ page }) => {
    const pedidos: string[] = [];
    page.on("request", (pedido) => {
      if (pedido.url().includes("/v1/verificacion/")) pedidos.push(pedido.url());
    });

    await page.goto("/verificar/0000");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/no es válida/)).toBeVisible();
    expect(pedidos).toEqual([]);
  });

  test("un token que supera el límite muestra el aviso sin reintento inmediato", async ({
    page,
  }) => {
    await page.goto(`/verificar/${TOKEN_LIMITE}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(/demasiadas consultas seguidas/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Reintentar" })).toHaveCount(0);
  });

  test("sin conexión muestra el error y Reintentar vuelve a consultar", async ({ page }) => {
    await page.route(`${URL_API_SIMULADA}/v1/verificacion/**`, (ruta) => ruta.abort());
    await page.goto(`/verificar/${TOKEN_HABILITADO}`);

    await expect(
      page.getByText("No pudimos verificar la credencial", { exact: true }),
    ).toBeVisible();
    const reintentar = page.getByRole("button", { name: "Reintentar" });
    await expect(reintentar).toBeVisible();

    await page.unroute(`${URL_API_SIMULADA}/v1/verificacion/**`);
    await reintentar.click();

    await expect(page.getByText("Habilitado", { exact: true })).toBeVisible();
    await expect(page.getByText("Ana Ejemplo")).toBeVisible();
  });

  test("la consulta a la API no lleva cookies", async ({ page, context }) => {
    // Aunque el navegador tenga la cookie de sesión, la verificación sale con `credentials: "omit"`.
    await context.addCookies([
      {
        name: "cp_sesion",
        value: "simulado.secretaria",
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
    let cookieEnviada: string | undefined = "no-se-consulto";
    page.on("request", (pedido) => {
      if (pedido.url().includes("/v1/verificacion/")) {
        cookieEnviada = pedido.headers()["cookie"];
      }
    });

    await page.goto(`/verificar/${TOKEN_HABILITADO}`);
    await expect(page.getByText("Habilitado", { exact: true })).toBeVisible();

    expect(cookieEnviada).toBeUndefined();
  });

  test("la página no muestra otros datos personales", async ({ page }) => {
    await page.goto(`/verificar/${TOKEN_HABILITADO}`);
    await page.waitForLoadState("networkidle");

    // innerText: solo lo visible en pantalla; los scripts del flight de Next no son contenido.
    const contenido = await page.locator("body").innerText();
    expect(contenido).not.toContain("DNI");
    expect(contenido?.toLowerCase()).not.toContain("pendiente");
    expect(contenido).not.toContain(TOKEN_HABILITADO);
  });

  test("la respuesta HTML llega con X-Robots-Tag noindex", async ({ page }) => {
    const respuesta = await page.goto(`/verificar/${TOKEN_HABILITADO}`);
    expect(respuesta?.headers()["x-robots-tag"]).toContain("noindex");
  });

  test("/verificar explica cómo escanear y enlaza al padrón", async ({ page }) => {
    await page.goto("/verificar");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Verificar una matrícula");

    await page.getByRole("link", { name: "Ver profesionales habilitados" }).click();
    await expect(page).toHaveURL(/\/padron/);
  });

  test("sin violaciones de accesibilidad serias con credencial habilitada", async ({ page }) => {
    await page.goto(`/verificar/${TOKEN_HABILITADO}`);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Habilitado", { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test("sin violaciones de accesibilidad serias con credencial no válida", async ({ page }) => {
    await page.goto("/verificar/0000");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/no es válida/)).toBeVisible();
    await revisarAccesibilidad(page);
  });
});
