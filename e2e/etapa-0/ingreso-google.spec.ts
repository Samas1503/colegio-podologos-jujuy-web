import { expect, test } from "@playwright/test";
import { esperarCarga, revisarAccesibilidad } from "../ayudantes";

// H-0.10 a H-0.13: el ingreso con Google decide solo por `/v1/auth/me` (RN-0.18).
// Los estados se ejercitan con tokens de la API simulada: `google-sin-acceso` (403
// uniforme) y `google-pendiente` (membresía en revisión). El intercambio real del
// código de OAuth queda fuera del alcance e2e: no hay proyecto Supabase de prueba.

function cookieGoogle(context: import("@playwright/test").BrowserContext, clave: string) {
  return context.addCookies([
    {
      name: "cp_sesion",
      value: `simulado.${clave}`,
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

test.describe("ingreso con Google", () => {
  test("el ingreso es con Google y nunca con contraseña", async ({ page }) => {
    await page.goto("/ingresar");
    await esperarCarga(page);
    await expect(page.getByRole("heading", { level: 1, name: "Ingresar al portal" })).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await expect(page.getByLabel(/contraseña/i)).toHaveCount(0);
    // La intro explica el modelo de cuenta de Google.
    await expect(page.getByText(/cuenta de Google registrada en el Colegio/)).toBeVisible();
  });

  test("muestra aviso uniforme cuando la cuenta no tiene acceso", async ({
    page,
    context,
  }) => {
    await cookieGoogle(context, "google-sin-acceso");
    await page.goto("/ingresar");
    await esperarCarga(page);

    await expect(
      page.getByRole("heading", { level: 2, name: "Esta cuenta no tiene acceso" }),
    ).toBeVisible();
    await expect(page.getByText(/no tiene acceso al sistema del Colegio/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Ingresar con otra cuenta" }),
    ).toBeVisible();
    // Uniforme: no dice si el correo existe, ni muestra legajo ni botón de Google alternativo.
    await expect(page.getByText(/correo no registrado|no existe/)).toHaveCount(0);
  });

  test("muestra cuenta en revisión sin acceso a negocio", async ({ page, context }) => {
    await cookieGoogle(context, "google-pendiente");
    await page.goto("/ingresar");
    await esperarCarga(page);

    await expect(
      page.getByRole("heading", { level: 2, name: "Cuenta en revisión" }),
    ).toBeVisible();
    await expect(page.getByText(/Cuando secretaría la valide/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();

    // Ninguna ruta de negocio queda accesible: sin roles, la guardia la frena.
    await page.goto("/panel/legajos");
    const sinPermiso = page.getByText(/Sin permiso|no tiene acceso/i);
    const ingreso = page.getByRole("heading", { level: 1, name: "Ingresar al portal" });
    await expect(sinPermiso.or(ingreso).first()).toBeVisible({ timeout: 15_000 });
  });

  test("muestra error claro y permite reintentar el ingreso", async ({ page }) => {
    await page.goto("/ingresar?error=google");
    await esperarCarga(page);

    await expect(
      page.getByText("No pudimos completar el ingreso con Google. Intente de nuevo."),
    ).toBeVisible();
    // Sin trazas ni códigos técnicos visibles.
    await expect(page.getByText(/oauth|callback|code=|error_description/i)).toHaveCount(0);
  });

  test("«Ingresar con otra cuenta» limpia la sesión y vuelve al ingreso limpio", async ({
    page,
    context,
  }) => {
    await cookieGoogle(context, "google-sin-acceso");
    await page.goto("/ingresar");
    await esperarCarga(page);
    await page.getByRole("button", { name: "Ingresar con otra cuenta" }).click();

    await expect(page).toHaveURL(/\/ingresar/);
    // Sin la cookie vieja, el estado «sin acceso» ya no aparece.
    await expect(
      page.getByRole("heading", { level: 2, name: "Esta cuenta no tiene acceso" }),
    ).toHaveCount(0);
  });

  test("la pantalla sin acceso no tiene violaciones serias de accesibilidad", async ({
    page,
    context,
  }) => {
    await cookieGoogle(context, "google-sin-acceso");
    await page.goto("/ingresar");
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
