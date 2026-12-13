import { test } from "@playwright/test";
import {
  esperarCarga,
  idLegajo,
  ingresarComo,
  revisarAccesibilidad,
  type UsuarioDePrueba,
} from "./ayudantes";

// Barrido de accesibilidad (axe, WCAG 2.2 AA sin violaciones serias ni críticas) en las rutas
// públicas y en las principales privadas con un rol permitido. Corre en los tres proyectos
// (celular, tablet y escritorio): el proyecto tablet solo ejecuta este archivo y responsive.

type RutaAccesibilidad = {
  ruta: string;
  nombre: string;
  usuario?: UsuarioDePrueba;
};

const RUTAS: RutaAccesibilidad[] = [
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
    ruta: `/panel/legajos/${idLegajo(1)}/credencial`,
    nombre: "credencial del legajo",
    usuario: "secretaria",
  },
  {
    ruta: "/panel/legajos?vista=documentacion",
    nombre: "documentación pendiente",
    usuario: "secretaria",
  },
  { ruta: "/panel/credenciales", nombre: "credenciales", usuario: "secretaria" },
  { ruta: "/panel/sitio-publico", nombre: "sitio público del panel", usuario: "secretaria" },
  {
    ruta: "/panel/sitio-publico?tipo=autoridad",
    nombre: "sitio público: autoridades",
    usuario: "secretaria",
  },
  { ruta: "/panel/usuarios", nombre: "usuarios", usuario: "secretaria" },
  { ruta: "/profesional", nombre: "inicio del profesional", usuario: "profesional" },
  { ruta: "/profesional/mi-legajo", nombre: "mi legajo", usuario: "profesional" },
  { ruta: "/profesional/mi-credencial", nombre: "mi credencial", usuario: "profesional" },
];

test.describe("accesibilidad", () => {
  for (const { ruta, nombre, usuario } of RUTAS) {
    test(`${nombre} no tiene violaciones serias de accesibilidad`, async ({ page, context }) => {
      if (usuario) {
        await ingresarComo(context, usuario);
      }
      await page.goto(ruta);
      await esperarCarga(page);
      await revisarAccesibilidad(page);
    });
  }
});
