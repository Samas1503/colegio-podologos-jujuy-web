import type { Sesion } from "@/lib/api/tipos";
import type { Rol } from "@/lib/auth/roles";

/**
 * Permisos `recurso.accion` que usa el frontend en las etapas 0, 1 y 3. Los manda
 * `GET /v1/auth/me` desde el catálogo `rol_permiso` del backend (propuesto, a alinear).
 * La interfaz los usa para mostrar u ocultar; quien decide siempre es el backend.
 */
export const PERMISOS = [
  "profesionales.leer",
  "profesionales.crear",
  "profesionales.editar",
  "profesionales.leer_datos_personales",
  "documentos.leer",
  "documentos.editar",
  "archivos.leer",
  "archivos.subir",
  "credenciales.leer",
  "credenciales.emitir",
  "credenciales.revocar",
  "legajo_propio.leer",
  "credencial_propia.leer",
  "contenidos.gestionar",
  "contenidos.restaurar",
  "usuarios.leer",
  "usuarios.validar",
  "roles.asignar",
  "personal.designar",
  "auditoria.leer",
  "estadisticas.leer",
  "documentos.revisar",
  "documentos.presentar",
  "formacion.validar",
  "panel.leer",
  "profesionales.exportar",
  "solicitudes_matriculacion.leer",
  "solicitudes_matriculacion.resolver",
  "sugerencias.registrar",
  "sugerencias.leer",
  "sugerencias.gestionar",
] as const;

export type Permiso = (typeof PERMISOS)[number];

const GESTION_LEGAJOS: Permiso[] = [
  "profesionales.leer",
  "profesionales.crear",
  "profesionales.editar",
  "profesionales.leer_datos_personales",
  "documentos.leer",
  "documentos.editar",
  "archivos.leer",
  "archivos.subir",
  "credenciales.leer",
  "credenciales.emitir",
  "credenciales.revocar",
  "contenidos.gestionar",
  "contenidos.restaurar",
];

/**
 * Fallback mientras `/me` no traiga `permisos`: misma matriz que las specs (deny by default;
 * «A definir» = sin permiso). `paciente` y `administrador_plataforma` no tienen permisos acá.
 */
export const PERMISOS_POR_ROL: Record<Rol, readonly Permiso[]> = {
  presidencia: [
    ...GESTION_LEGAJOS,
    "auditoria.leer",
    "usuarios.leer",
    "roles.asignar",
    "estadisticas.leer",
    "documentos.revisar",
    "formacion.validar",
    "panel.leer",
    "profesionales.exportar",
    "solicitudes_matriculacion.leer",
    "solicitudes_matriculacion.resolver",
    "sugerencias.leer",
    "sugerencias.gestionar",
  ],
  secretaria: [
    ...GESTION_LEGAJOS,
    "usuarios.leer",
    "usuarios.validar",
    "estadisticas.leer",
    "documentos.revisar",
    "formacion.validar",
    "panel.leer",
    "profesionales.exportar",
    "solicitudes_matriculacion.leer",
    "solicitudes_matriculacion.resolver",
  ],
  tesoreria: ["profesionales.leer", "documentos.leer", "archivos.leer", "estadisticas.leer"],
  administrador_institucion: [
    "usuarios.leer",
    "usuarios.validar",
    "roles.asignar",
    "personal.designar",
    "archivos.leer",
    "archivos.subir",
    "estadisticas.leer",
  ],
  profesional: [
    "legajo_propio.leer",
    "credencial_propia.leer",
    "archivos.leer",
    "archivos.subir",
    "documentos.presentar",
    "sugerencias.registrar",
  ],
  paciente: [],
  administrador_plataforma: [],
};

const esPermiso = (valor: unknown): valor is Permiso =>
  typeof valor === "string" && (PERMISOS as readonly string[]).includes(valor);

/** Traduce los códigos finos del backend a los permisos de navegación/pantalla del frontend. */
function permisosBackend(codigo: string, alcance: string): Permiso[] {
  const si = alcance === "si";
  const equivalencias: Record<string, Permiso[]> = {
    "profesional.crear": ["profesionales.crear"],
    "profesional.actualizar": ["profesionales.editar"],
    "datos_personales.leer": ["profesionales.leer_datos_personales"],
    "documento.leer": ["documentos.leer"],
    "documento.crear": ["documentos.editar"],
    "documento.actualizar": ["documentos.editar"],
    "credencial.emitir": ["credenciales.emitir"],
    "credencial.revocar": ["credenciales.revocar"],
    "contenido.leer": ["contenidos.gestionar"],
    "contenido.crear": ["contenidos.gestionar"],
    "contenido.actualizar": ["contenidos.gestionar"],
    "contenido.eliminar": ["contenidos.gestionar"],
    "contenido.restaurar": ["contenidos.restaurar"],
    "usuario.leer": ["usuarios.leer"],
    "usuario.validar": ["usuarios.validar"],
    "usuario.asignar_rol": ["roles.asignar"],
    "personal.designar": ["personal.designar"],
    "auditoria.leer": ["auditoria.leer"],
    "archivo.leer": ["archivos.leer"],
    "archivo.crear": ["archivos.subir"],
    "estadistica.leer": ["estadisticas.leer"],
    "documento.revisar": ["documentos.revisar"],
    "documento.presentar": ["documentos.presentar"],
    "formacion.validar": ["formacion.validar"],
    "panel.leer": ["panel.leer"],
    "profesional.exportar": ["profesionales.exportar"],
    "solicitud_matriculacion.leer": ["solicitudes_matriculacion.leer"],
    "solicitud_matriculacion.resolver": ["solicitudes_matriculacion.resolver"],
    "sugerencia.registrar": ["sugerencias.registrar"],
    "sugerencia.leer": ["sugerencias.leer"],
    "sugerencia.gestionar": ["sugerencias.gestionar"],
  };
  if (codigo === "profesional.leer") return [si ? "profesionales.leer" : "legajo_propio.leer"];
  if (codigo === "credencial.leer") return [si ? "credenciales.leer" : "credencial_propia.leer"];
  return equivalencias[codigo] ?? [];
}

/** Acepta strings del contrato anterior y objetos `{codigo, alcance}` del backend implementado. */
export function normalizarPermisosApi(valor: unknown): Permiso[] | undefined {
  if (!Array.isArray(valor)) return undefined;
  const permisos = new Set<Permiso>();
  for (const item of valor) {
    if (esPermiso(item)) permisos.add(item);
    else if (typeof item === "object" && item !== null) {
      const crudo = item as { codigo?: unknown; alcance?: unknown };
      if (typeof crudo.codigo === "string") {
        for (const permiso of permisosBackend(
          crudo.codigo,
          typeof crudo.alcance === "string" ? crudo.alcance : "si",
        )) {
          permisos.add(permiso);
        }
      }
    }
  }
  return [...permisos];
}

/** Permisos efectivos: los de la API si vienen; si no, los derivados de los roles. */
export function permisosDeSesion(sesion: Pick<Sesion, "roles" | "permisos">): Set<Permiso> {
  if (Array.isArray(sesion.permisos)) return new Set(normalizarPermisosApi(sesion.permisos));
  return new Set(sesion.roles.flatMap((rol) => PERMISOS_POR_ROL[rol] ?? []));
}

export function tienePermiso(
  sesion: Pick<Sesion, "roles" | "permisos"> | null,
  permiso: Permiso,
): boolean {
  return sesion ? permisosDeSesion(sesion).has(permiso) : false;
}
