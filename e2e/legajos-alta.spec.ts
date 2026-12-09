import { expect, test, type TestInfo } from "@playwright/test";
import { ingresarComo, legajoExclusivo, revisarAccesibilidad } from "./ayudantes";

/**
 * Matrícula única por proyecto (celular, tablet y escritorio corren en paralelo contra la
 * misma API simulada): MP-90, MP-91 y MP-92 no existen en los legajos ficticios.
 */
function matriculaDelProyecto(testInfo: TestInfo) {
  const proyectos = ["celular", "tablet", "escritorio"];
  const indice = Math.max(0, proyectos.indexOf(testInfo.project.name));
  return `MP-9${indice}`;
}

test.describe("alta de legajo", () => {
  test("secretaría crea un legajo con matrícula única y llega a la ficha", async ({
    page,
    context,
  }, testInfo) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos/nuevo");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Nuevo legajo" })).toBeVisible();
    await revisarAccesibilidad(page);

    await page.getByLabel("Nombre completo").fill("María Ejemplo");
    await page.getByLabel("Matrícula", { exact: true }).fill(matriculaDelProyecto(testInfo));
    await page.getByRole("button", { name: "Guardar legajo" }).click();
    await page.waitForLoadState("networkidle");

    // El alta redirige a la ficha nueva con el aviso de creado.
    await expect(page).toHaveURL(/\/panel\/legajos\/[0-9a-f-]+\?creado=1/);
    await expect(page.getByRole("heading", { level: 1, name: "María Ejemplo" })).toBeVisible();
  });

  test("una matrícula duplicada muestra el error en el campo y conserva lo escrito", async ({
    page,
    context,
  }) => {
    await ingresarComo(context, "secretaria");
    await page.goto("/panel/legajos/nuevo");
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Nombre completo").fill("María Ejemplo");
    // MP-0001 ya existe en los legajos ficticios de la API simulada.
    await page.getByLabel("Matrícula", { exact: true }).fill("MP-0001");
    await page.getByRole("button", { name: "Guardar legajo" }).click();
    await page.waitForLoadState("networkidle");

    // Seguimos en el formulario, el error queda en el campo matrícula.
    await expect(page).toHaveURL(/\/panel\/legajos\/nuevo/);
    const campoMatricula = page.getByLabel("Matrícula", { exact: true });
    await expect(campoMatricula).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Ya existe un legajo con esa matrícula.").first()).toBeVisible();
    // Lo escrito se conserva.
    await expect(page.getByLabel("Nombre completo")).toHaveValue("María Ejemplo");
    await expect(campoMatricula).toHaveValue("MP-0001");
  });

  test("tesorería no puede entrar al alta de legajo", async ({ page, context }) => {
    await ingresarComo(context, "tesoreria");
    await page.goto("/panel/legajos/nuevo");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Sin permiso")).toBeVisible();
    await expect(page.getByLabel("Matrícula", { exact: true })).toHaveCount(0);
  });
});

test.describe("edición de legajo", () => {
  test("secretaría edita el nombre y se ve en la ficha", async ({ page, context }, testInfo) => {
    const profesionalId = legajoExclusivo(testInfo, 2);
    await ingresarComo(context, "secretaria");
    await page.goto(`/panel/legajos/${profesionalId}/editar`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { level: 1, name: "Editar legajo" })).toBeVisible();
    await revisarAccesibilidad(page);

    const campoNombre = page.getByLabel("Nombre completo");
    await expect(campoNombre).not.toHaveValue("");
    await campoNombre.fill("Nombre Editado Ejemplo");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(new RegExp(`/panel/legajos/${profesionalId}\\?actualizado=1`));
    await expect(
      page.getByRole("heading", { level: 1, name: "Nombre Editado Ejemplo" }),
    ).toBeVisible();
  });
});
