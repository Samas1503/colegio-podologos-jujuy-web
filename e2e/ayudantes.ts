import AxeBuilder from "@axe-core/playwright";
import { expect, type BrowserContext, type Page, type TestInfo } from "@playwright/test";

// Mismo puerto que playwright.config.ts: configurable porque varias sesiones comparten la máquina.
export const URL_API_SIMULADA = `http://127.0.0.1:${process.env.E2E_PUERTO_API ?? 3999}`;

/** Claves del driver dev del backend (plan del backend §5). */
export type UsuarioDePrueba =
  | "presidencia"
  | "secretaria"
  | "tesoreria"
  | "profesional"
  | "profesional-sin-legajo"
  | "paciente"
  | "administrador-institucion";

/**
 * Deja la sesión lista sin pasar por la pantalla de ingreso: pone la cookie httpOnly con el
 * token que acepta la API simulada. El flujo de ingreso se prueba aparte en ingresar.spec.ts.
 */
export async function ingresarComo(context: BrowserContext, usuario: UsuarioDePrueba) {
  await context.addCookies([
    {
      name: "cp_sesion",
      value: `simulado.${usuario}`,
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

/** UUID de un legajo ficticio de la API simulada (1 a 60). */
export function idLegajo(n: number) {
  return `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

/**
 * Legajo exclusivo para tests que modifican datos (habilitación, credencial), así los
 * proyectos que corren en paralelo no se pisan. `grupo` va de 0 a 5; usa los legajos 40 a 57.
 */
export function legajoExclusivo(testInfo: TestInfo, grupo: number) {
  const proyectos = ["celular", "tablet", "escritorio"];
  const indice = Math.max(0, proyectos.indexOf(testInfo.project.name));
  return idLegajo(40 + grupo * 3 + indice);
}

/** axe sin violaciones serias ni críticas (WCAG 2.2 AA). */
export async function revisarAccesibilidad(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const graves = resultado.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(
    graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
  ).toEqual([]);
}

/**
 * Espera a que la página cargue y React la hidrate. Reemplaza a `networkidle`, que con
 * `next dev` cargado en CI no llega nunca aunque la página ya esté renderizada.
 */
export async function esperarCarga(page: Page) {
  await page.waitForLoadState("load");
  await page.waitForFunction(() => document.documentElement.dataset.hidratado === "1", null, {
    timeout: 20_000,
  });
}
