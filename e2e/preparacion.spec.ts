import { expect, test as setup } from "@playwright/test";
import { ingresarComo, URL_API_SIMULADA, type UsuarioDePrueba } from "./ayudantes";
import { ID_CONTENIDO_AUTORIDAD, ID_CURSO_ABIERTO, ID_EVENTO } from "./api-simulada/datos.mjs";
import { MATRIZ_RUTAS_ROLES, USUARIOS_MATRIZ } from "./matriz-rutas-roles";

// La API simulada es compartida por todos los proyectos que corren en paralelo.
// Se reinicia una sola vez antes de toda la suite (este proyecto es dependencia
// de los demás): ningún test la reinicia después, así el estado solo cambia por
// las mutaciones de los propios tests y un proyecto no puede borrarle los datos
// a otro en el medio de una corrida. Los tests que mutan crean entidades propias
// (con el nombre del proyecto en el título) o actúan sobre objetivos distintos.
setup("reiniciar la API simulada", async ({ request }) => {
  const respuesta = await request.post(`${URL_API_SIMULADA}/__simulado/reiniciar`);
  expect(respuesta.status()).toBe(204);
});

type Destino = { ruta: string; usuario?: UsuarioDePrueba };

// Rutas copiadas de accesibilidad.spec.ts y responsive.spec.ts (copia deliberada:
// importar de un spec arrastraría la ejecución de sus tests).
const RUTAS_BARRIDOS: Destino[] = [
  { ruta: "/" },
  { ruta: "/padron" },
  { ruta: "/verificar" },
  { ruta: "/cursos" },
  { ruta: "/eventos" },
  { ruta: "/autoridades" },
  { ruta: "/legislacion" },
  { ruta: "/ingresar" },
  { ruta: "/panel", usuario: "secretaria" },
  { ruta: "/panel/legajos", usuario: "secretaria" },
  { ruta: "/panel/credenciales", usuario: "secretaria" },
  { ruta: "/panel/sitio-publico", usuario: "secretaria" },
  { ruta: "/panel/sitio-publico?tipo=autoridad", usuario: "secretaria" },
  { ruta: "/panel/usuarios", usuario: "secretaria" },
  { ruta: "/profesional", usuario: "profesional" },
  { ruta: "/profesional/mi-legajo", usuario: "profesional" },
  { ruta: "/profesional/mi-credencial", usuario: "profesional" },
  { ruta: "/matricularme" },
  { ruta: "/panel/solicitudes-matriculacion", usuario: "secretaria" },
  { ruta: "/panel/sugerencias", usuario: "presidencia" },
  { ruta: "/profesional/mi-documentacion", usuario: "profesional" },
  { ruta: "/profesional/sugerencias", usuario: "profesional" },
];

// Detalles públicos y formularios del panel que usan los specs pero no están en la matriz
// ni en los barridos, con ids que existen en la API simulada.
const RUTAS_DETALLES: Destino[] = [
  { ruta: `/cursos/${ID_CURSO_ABIERTO}` },
  { ruta: `/eventos/${ID_EVENTO}` },
  { ruta: "/panel/sitio-publico/nuevo?tipo=curso", usuario: "secretaria" },
  { ruta: `/panel/sitio-publico/${ID_CURSO_ABIERTO}`, usuario: "secretaria" },
  { ruta: `/panel/sitio-publico/${ID_CONTENIDO_AUTORIDAD}`, usuario: "secretaria" },
  { ruta: "/panel/cursos/nuevo?tipo=evento", usuario: "secretaria" },
  { ruta: `/panel/cursos/${ID_CURSO_ABIERTO}`, usuario: "secretaria" },
  { ruta: "/panel/credenciales/imprimir", usuario: "secretaria" },
  { ruta: "/panel/legajos/nuevo", usuario: "secretaria" },
];

function primerUsuarioPermitido(esperado: Record<string, string>): UsuarioDePrueba | undefined {
  for (const usuario of USUARIOS_MATRIZ) {
    if (esperado[usuario] === "permitido") {
      return usuario === "sin-sesion" ? undefined : usuario;
    }
  }
  return undefined;
}

// En CI la suite corre contra `next dev` con caché vacío: la primera visita a cada ruta
// compila el servidor y los bundles del cliente y, con los proyectos en paralelo, los tests
// vencen esperando la hidratación. Este setup recorre antes todas las rutas para dejarlas
// compiladas. Es secuencial y tolerante a fallos: solo importa que la compilación ocurra,
// no que cada página renderice bien (eso lo verifican los tests de verdad).
setup("precompilar las rutas", async ({ browser }) => {
  setup.setTimeout(15 * 60_000);

  const destinos: Destino[] = [];
  const vistas = new Set<string>();
  const agregar = (destino: Destino) => {
    const clave = `${destino.usuario ?? "sin-sesion"} ${destino.ruta}`;
    if (vistas.has(clave)) return;
    vistas.add(clave);
    destinos.push(destino);
  };

  for (const fila of MATRIZ_RUTAS_ROLES) {
    agregar({ ruta: fila.ruta, usuario: primerUsuarioPermitido(fila.esperado) });
  }
  for (const destino of [...RUTAS_BARRIDOS, ...RUTAS_DETALLES]) {
    agregar(destino);
  }

  const contextos = new Map<string, Awaited<ReturnType<typeof browser.newContext>>>();
  const contextoPara = async (usuario?: UsuarioDePrueba) => {
    const clave = usuario ?? "sin-sesion";
    const existente = contextos.get(clave);
    if (existente) return existente;
    const contexto = await browser.newContext();
    if (usuario) await ingresarComo(contexto, usuario);
    contextos.set(clave, contexto);
    return contexto;
  };

  let fallidos = 0;
  try {
    for (const destino of destinos) {
      const contexto = await contextoPara(destino.usuario);
      const page = await contexto.newPage();
      try {
        await page.goto(destino.ruta, { timeout: 120_000 });
        await page.waitForFunction(() => document.documentElement.dataset.hidratado === "1", null, {
          timeout: 120_000,
        });
      } catch (error) {
        fallidos += 1;
        console.warn(
          `[precompilar] no se pudo preparar ${destino.ruta}: ${error instanceof Error ? error.message : error}`,
        );
      } finally {
        await page.close();
      }
    }
  } finally {
    for (const contexto of contextos.values()) {
      await contexto.close();
    }
  }
  console.warn(
    `[precompilar] ${destinos.length} destinos recorridos, ${fallidos} fallaron (no afecta la compilación)`,
  );
});
