import { expect, test } from "@playwright/test";
import { esperarCarga, idLegajo, revisarAccesibilidad } from "./ayudantes";

// Perfil público del profesional: sin sesión. Solo campos públicos (adenda §7.1):
// nunca DNI, fecha de nacimiento ni contacto, aunque el legajo interno los tenga.

test.describe("perfil público del profesional", () => {
  test("muestra nombre, matrícula, insignias y formación del legajo 1", async ({ page }) => {
    await page.goto(`/profesionales/${idLegajo(1)}`);
    await esperarCarga(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ana Ejemplo");
    await expect(page.getByText("MP-0001")).toBeVisible();
    await expect(page.getByText("Matrícula habilitada", { exact: true })).toBeVisible();

    // Formación del legajo ficticio 1, con institución y año en cada ítem.
    await expect(page.getByRole("heading", { name: "Formación" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Podóloga" })).toBeVisible();
    await expect(page.getByText("Instituto Ficticio de Podología")).toBeVisible();
    await expect(page.getByText("2019")).toBeVisible();
    // Los cursos del legajo ficticio están pendientes de validación: el perfil
    // público solo expone ítems validados, así que no aparecen.
    await expect(page.getByText("Curso de ortesis plantares")).toHaveCount(0);
    await expect(page.getByText("Especialización en pie diabético")).toBeVisible();

    // El chip de respaldo aparece en los ítems con documento registrado (título y bioseguridad).
    // La insignia de cantidad («N antecedentes con respaldo…») no es un chip: se exige el
    // texto exacto del chip que acompaña a cada antecedente.
    const marcas = page.getByText("Con respaldo documental", { exact: true });
    await expect(marcas.first()).toBeVisible();
    expect(await marcas.count()).toBe(2);

    // La especialización validada aparece como ítem de formación; la sección
    // «Especialidades» ya no existe en ninguna superficie (RN-3.22, ADR 0011) y la
    // localidad del domicilio interno no se publica (RN-3.23).
    await expect(page.getByText("Especialización en pie diabético")).toBeVisible();
    await expect(page.getByText(/[Ee]specialidades/)).toHaveCount(0);
    await expect(page.getByText(/[Ll]ocalidad/)).toHaveCount(0);
  });

  test("el HTML no expone datos personales aunque el legajo interno los tenga", async ({
    page,
  }) => {
    await page.goto(`/profesionales/${idLegajo(1)}`);
    await esperarCarga(page);
    const html = await page.content();
    expect(html).not.toContain("00.000.");
    expect(html).not.toContain("persona@ejemplo.invalid");
    expect(html).not.toContain("Localidad Ficticia");
    expect(html).not.toContain("Pie diabético","Ortesis");
    expect(html).not.toContain("+540000000000");
    expect(html).not.toContain("1990");
    expect(html).not.toContain("Calle Ficticia");
    expect(html).not.toContain("documentoId");
  });

  test("un legajo no habilitado no tiene perfil público y muestra el vacío", async ({ page }) => {
    await page.goto(`/profesionales/${idLegajo(2)}`);
    await esperarCarga(page);
    await expect(
      page.getByText("No encontramos ese profesional en el padrón público."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Consultar el padrón de profesionales" }),
    ).toBeVisible();
  });

  test("el perfil es accesible", async ({ page }) => {
    await page.goto(`/profesionales/${idLegajo(1)}`);
    await esperarCarga(page);
    await revisarAccesibilidad(page);
  });
});
