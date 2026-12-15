import { idLegajo, type UsuarioDePrueba } from "./ayudantes";
import { TOKEN_HABILITADO } from "./api-simulada/datos.mjs";

/**
 * Matriz de rutas × roles finales (etapas 0, 1 y 3), derivada de las guardias reales del
 * código (`requerirRoles`/`requerirPermiso` en cada página, `GuardiaZona` en los layouts)
 * y de PERMISOS_POR_ROL. El test `permisos.spec.ts` la recorre entera y el documento
 * `docs/matriz-rutas-roles.md` la repite en formato legible; se actualizan en el mismo cambio.
 *
 * Valores:
 * - "permitido": la página se muestra (hay h1 y no aparece «Sin permiso»).
 * - "sin-permiso": hay sesión pero falta el rol o el permiso; se ve el estado «Sin permiso».
 * - "ingreso": sin sesión, la zona privada redirige a /ingresar con `volver`.
 *
 * Recordatorio del 2026-12-09: el rol `comision` no existe (decisión del responsable).
 */

export type ResultadoEsperado = "permitido" | "sin-permiso" | "ingreso";

/** `sin-sesion` no es una clave del driver dev: significa navegar sin cookie. */
export type ClaveUsuarioMatriz = "sin-sesion" | UsuarioDePrueba;

export const USUARIOS_MATRIZ = [
  "sin-sesion",
  "presidencia",
  "secretaria",
  "tesoreria",
  "administrador-institucion",
  "profesional",
  "profesional-sin-legajo",
  "paciente",
] as const satisfies readonly ClaveUsuarioMatriz[];

export type FilaMatriz = {
  ruta: string;
  /** Nombre legible de la sección, para el título del test y el documento. */
  nombre: string;
  esperado: Record<ClaveUsuarioMatriz, ResultadoEsperado>;
  nota?: string;
};

function todosPermitidos(): Record<ClaveUsuarioMatriz, ResultadoEsperado> {
  return Object.fromEntries(USUARIOS_MATRIZ.map((usuario) => [usuario, "permitido"])) as Record<
    ClaveUsuarioMatriz,
    ResultadoEsperado
  >;
}

/**
 * Zona privada: sin sesión siempre redirige al ingreso; los usuarios listados entran y
 * el resto (con sesión) ve «Sin permiso», ya sea por la guardia de zona o por la de la página.
 */
function zonaPrivada(
  permitidos: readonly Exclude<ClaveUsuarioMatriz, "sin-sesion">[],
): Record<ClaveUsuarioMatriz, ResultadoEsperado> {
  return Object.fromEntries(
    USUARIOS_MATRIZ.map((usuario) => [
      usuario,
      usuario === "sin-sesion"
        ? "ingreso"
        : permitidos.includes(usuario)
          ? "permitido"
          : "sin-permiso",
    ]),
  ) as Record<ClaveUsuarioMatriz, ResultadoEsperado>;
}

const LECTURA_LEGAJOS = ["presidencia", "secretaria", "tesoreria"] as const;
const GESTION_LEGAJOS = ["presidencia", "secretaria"] as const;
const ZONA_PANEL = ["presidencia", "secretaria", "tesoreria", "administrador-institucion"] as const;
const ZONA_PROFESIONAL = ["profesional", "profesional-sin-legajo"] as const;

export const MATRIZ_RUTAS_ROLES: FilaMatriz[] = [
  // --- Rutas públicas (etapas 0 y 3): entra todo el mundo, con o sin sesión. ---
  { ruta: "/", nombre: "Portada", esperado: todosPermitidos() },
  { ruta: "/padron", nombre: "Padrón público", esperado: todosPermitidos() },
  { ruta: "/verificar", nombre: "Verificar matrícula", esperado: todosPermitidos() },
  {
    ruta: `/verificar/${TOKEN_HABILITADO}`,
    nombre: "Resultado de verificación",
    esperado: todosPermitidos(),
  },
  { ruta: "/cursos", nombre: "Cursos públicos", esperado: todosPermitidos() },
  { ruta: "/eventos", nombre: "Eventos públicos", esperado: todosPermitidos() },
  { ruta: "/autoridades", nombre: "Autoridades", esperado: todosPermitidos() },
  { ruta: "/legislacion", nombre: "Legislación", esperado: todosPermitidos() },
  { ruta: "/ingresar", nombre: "Ingreso", esperado: todosPermitidos() },
  {
    ruta: "/matricularme",
    nombre: "Solicitud de matriculación",
    // H-3.12: formulario público sin cuenta; nunca pide ingreso.
    esperado: todosPermitidos(),
  },
  {
    ruta: `/profesionales/${idLegajo(1)}`,
    nombre: "Perfil público del profesional",
    esperado: todosPermitidos(),
  },

  // --- Panel del Colegio (etapa 1 y gestión de contenidos de la etapa 3). ---
  {
    ruta: "/panel",
    nombre: "Inicio del panel",
    esperado: zonaPrivada(ZONA_PANEL),
  },
  {
    ruta: "/panel/legajos",
    nombre: "Legajos",
    // Guardia: requerirRoles(ROLES_LECTURA_LEGAJOS).
    esperado: zonaPrivada(LECTURA_LEGAJOS),
  },
  {
    ruta: `/panel/legajos/${idLegajo(1)}`,
    nombre: "Ficha del legajo",
    // Guardia: requerirPermiso("profesionales.leer"); tesorería la tiene en el fallback.
    esperado: zonaPrivada(LECTURA_LEGAJOS),
  },
  {
    ruta: `/panel/legajos/${idLegajo(1)}/credencial`,
    nombre: "Credencial del legajo",
    // Guardia: requerirRoles(ROLES_GESTION_LEGAJOS); tesorería lee legajos pero no la credencial.
    esperado: zonaPrivada(GESTION_LEGAJOS),
  },
  {
    ruta: "/panel/legajos?vista=documentacion",
    nombre: "Documentación pendiente (vista de legajos)",
    // Guardia: requerirPermiso("panel.leer"); la bandeja es parte del panel operativo
    // (H-1.27) y tesorería no la ve hasta que PA-1.15 se cierre.
    esperado: zonaPrivada(["presidencia", "secretaria"]),
  },
  {
    ruta: "/panel/documentacion",
    nombre: "Documentación pendiente (dirección vieja)",
    // Redirige a /panel/legajos?vista=documentacion y ahí se aplica panel.leer.
    esperado: zonaPrivada(["presidencia", "secretaria"]),
  },
  {
    ruta: "/panel/credenciales",
    nombre: "Credenciales",
    // Guardia: requerirRoles(ROLES_GESTION_LEGAJOS).
    esperado: zonaPrivada(GESTION_LEGAJOS),
  },
  {
    ruta: "/panel/sitio-publico",
    nombre: "Agenda de eventos",
    // Guardia: requerirPermiso("contenidos.gestionar") dentro del listado.
    esperado: zonaPrivada(GESTION_LEGAJOS),
  },
  {
    ruta: "/panel/cursos",
    nombre: "Cursos del panel (dirección vieja)",
    // Redirige a /panel/sitio-publico?tipo=curso y ahí se aplica contenidos.gestionar.
    esperado: zonaPrivada(GESTION_LEGAJOS),
  },
  {
    ruta: "/panel/portal",
    nombre: "Portal del panel (dirección vieja)",
    // Redirige a /panel/sitio-publico?tipo=autoridad y ahí se aplica contenidos.gestionar.
    esperado: zonaPrivada(GESTION_LEGAJOS),
  },
  {
    ruta: "/panel/archivos",
    nombre: "Archivos (dirección vieja)",
    // Redirige a /panel/legajos y ahí se aplica profesionales.leer.
    esperado: zonaPrivada(LECTURA_LEGAJOS),
  },
  {
    ruta: "/panel/usuarios",
    nombre: "Usuarios",
    // Guardia: requerirPermiso("usuarios.validar"): en el fallback lo tienen secretaría y
    // administración de la institución; presidencia no (la spec dice «A definir» = denegar).
    esperado: zonaPrivada(["secretaria", "administrador-institucion"]),
  },
  {
    ruta: "/panel/solicitudes-matriculacion",
    nombre: "Solicitudes de matriculación",
    // Guardia: requerirPermiso("solicitudes_matriculacion.leer"); la tienen presidencia y secretaría.
    esperado: zonaPrivada(["presidencia", "secretaria"]),
  },
  {
    ruta: "/panel/sugerencias",
    nombre: "Quejas y sugerencias",
    // Guardia: requerirPermiso("sugerencias.leer"); hoy solo presidencia (PA-3.15 abierta).
    esperado: zonaPrivada(["presidencia"]),
  },

  // --- Espacio del profesional (etapa 1). ---
  {
    ruta: "/profesional",
    nombre: "Inicio del profesional",
    esperado: zonaPrivada(ZONA_PROFESIONAL),
  },
  {
    ruta: "/profesional/mi-legajo",
    nombre: "Mi legajo",
    // La guardia deja pasar al profesional sin legajo vinculado (tiene el permiso por rol);
    // la página le muestra «Cuenta no vinculada», que sigue siendo acceso permitido.
    esperado: zonaPrivada(ZONA_PROFESIONAL),
  },
  {
    ruta: "/profesional/mi-credencial",
    nombre: "Mi credencial",
    // Igual: permitido por rol; sin credencial vigente la página muestra el estado vacío.
    esperado: zonaPrivada(ZONA_PROFESIONAL),
  },
  {
    ruta: "/profesional/mi-documentacion",
    nombre: "Mi documentación",
    // Guardia: requerirPermiso("documentos.presentar"); la tiene el profesional por rol.
    esperado: zonaPrivada(ZONA_PROFESIONAL),
  },
  {
    ruta: "/profesional/sugerencias",
    nombre: "Enviar queja o sugerencia",
    // Guardia: requerirPermiso("sugerencias.registrar"); la tiene el profesional por rol.
    esperado: zonaPrivada(ZONA_PROFESIONAL),
  },
];
