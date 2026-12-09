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
  "credenciales.leer",
  "credenciales.emitir",
  "credenciales.revocar",
  "legajo_propio.leer",
  "credencial_propia.leer",
  "contenidos.gestionar",
  "contenidos.restaurar",
  "usuarios.validar",
  "roles.asignar",
  "personal.designar",
  "auditoria.leer",
] as const;

export type Permiso = (typeof PERMISOS)[number];

const GESTION_LEGAJOS: Permiso[] = [
  "profesionales.leer",
  "profesionales.crear",
  "profesionales.editar",
  "profesionales.leer_datos_personales",
  "documentos.leer",
  "documentos.editar",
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
  presidencia: [...GESTION_LEGAJOS, "auditoria.leer"],
  secretaria: [...GESTION_LEGAJOS, "usuarios.validar"],
  tesoreria: ["profesionales.leer", "documentos.leer"],
  administrador_institucion: ["usuarios.validar", "roles.asignar", "personal.designar"],
  profesional: ["legajo_propio.leer", "credencial_propia.leer"],
  paciente: [],
  administrador_plataforma: [],
};

const esPermiso = (valor: unknown): valor is Permiso =>
  typeof valor === "string" && (PERMISOS as readonly string[]).includes(valor);

/** Permisos efectivos: los de la API si vienen; si no, los derivados de los roles. */
export function permisosDeSesion(sesion: Pick<Sesion, "roles" | "permisos">): Set<Permiso> {
  if (Array.isArray(sesion.permisos)) return new Set(sesion.permisos.filter(esPermiso));
  return new Set(sesion.roles.flatMap((rol) => PERMISOS_POR_ROL[rol] ?? []));
}

export function tienePermiso(
  sesion: Pick<Sesion, "roles" | "permisos"> | null,
  permiso: Permiso,
): boolean {
  return sesion ? permisosDeSesion(sesion).has(permiso) : false;
}
