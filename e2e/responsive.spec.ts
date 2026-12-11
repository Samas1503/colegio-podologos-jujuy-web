import { expect, test } from "@playwright/test";
import { idLegajo, ingresarComo, type UsuarioDePrueba } from "./ayudantes";

// Chequeos responsive en 360, 768 y 1280 px de ancho: sin scroll horizontal y con los
// botones visibles de al menos 44 px de alto (objetivo táctil WCAG 2.2, AA). Mismas rutas
// que el barrido de accesibilidad. Corre en los tres proyectos; el ancho se fuerza con
// setViewportSize así el resultado no depende del dispositivo emulado.

type RutaResponsive = {
  ruta: string;
  nombre: string;
  usuario?: UsuarioDePrueba;
};

const RUTAS: RutaResponsive[] = [
  { ruta: "/", nombre: "portada" },
  { ruta: "/padron", nombre: "padrón público" },
  { ruta: "/verificar", nombre: "verificar matrícula" },
  { ruta: "/cursos", nombre: "cursos públicos" },
  { ruta: "/eventos", nombre: "eventos públicos" },
  { ruta: "/autoridades", nombre: "autoridades" },
  { ruta: "/legislacion", nombre: "legislación" },
  { ruta: "/ingresar", nombre: "ingreso" },
  { ruta: `/profesionales/${idLegajo(1)}`, nombre: "perfil público del profesional" },
  { ruta: "/panel", nombre: "inicio del panel", usuario: "secretaria" },
  { ruta: "/panel/legajos", nombre: "legajos", usuario: "secretaria" },
  { ruta: `/panel/legajos/${idLegajo(1)}`, nombre: "ficha del legajo", usuario: "secretaria" },
  {
    ruta: "/panel/legajos?vista=documentacion",
    nombre: "documentación pendiente",
    usuario: "secretaria",
  },
  { ruta: "/panel/sitio-publico", nombre: "sitio público del panel", usuario: "secretaria" },
  { ruta: "/panel/credenciales", nombre: "credenciales", usuario: "secretaria" },
  { ruta: "/panel/usuarios", nombre: "usuarios", usuario: "secretaria" },
  { ruta: "/profesional", nombre: "inicio del profesional", usuario: "profesional" },
  { ruta: "/profesional/mi-legajo", nombre: "mi legajo", usuario: "profesional" },
  { ruta: "/profesional/mi-credencial", nombre: "mi credencial", usuario: "profesional" },
];

const ANCHOS = [360, 768, 1280] as const;

/** Muestra de botones visibles: hasta 10 por página alcanza para detectar targets chicos. */
const MAXIMO_BOTONES_MUESTREADOS = 10;

test.describe("responsive", () => {
  for (const { ruta, nombre, usuario } of RUTAS) {
    for (const ancho of ANCHOS) {
      test(`${nombre} a ${ancho}px: sin scroll horizontal y botones de 44px o más`, async ({
        page,
        context,
      }) => {
        await page.setViewportSize({ width: ancho, height: 900 });
        if (usuario) {
          await ingresarComo(context, usuario);
        }
        await page.goto(ruta);
        await page.waitForLoadState("networkidle");

        const scroll = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scroll.scrollWidth, `scroll horizontal en ${ruta} a ${ancho}px`).toBeLessThanOrEqual(
          scroll.clientWidth + 1,
        );

        // Se excluye el indicador de herramientas de Next en desarrollo (nextjs-portal).
        const botones = page.locator("main, header, footer, aside").getByRole("button");
        const total = Math.min(await botones.count(), MAXIMO_BOTONES_MUESTREADOS);
        for (let i = 0; i < total; i += 1) {
          const boton = botones.nth(i);
          if (!(await boton.isVisible())) continue;
          const caja = await boton.boundingBox();
          if (!caja) continue;
          const texto = (await boton.textContent())?.trim().slice(0, 40) ?? "(sin texto)";
          expect(
            caja.height,
            `botón «${texto}» de ${caja.height}px de alto en ${ruta} a ${ancho}px`,
          ).toBeGreaterThanOrEqual(44);
        }
      });
    }
  }
});
