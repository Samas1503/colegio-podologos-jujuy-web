import type { Permiso } from "@/lib/auth/permisos";
import { URL_REQUISITOS_PDF } from "@/config/requisitos-matriculacion";

/** Íconos de línea disponibles para el menú lateral (ver `iconos-navegacion.ts`). */
export type IconoNav =
  | "inicio"
  | "legajos"
  | "documentacion"
  | "credenciales"
  | "archivos"
  | "usuarios"
  | "cursos"
  | "portal"
  | "sitio"
  | "verificar"
  | "requisitos";

export type EnlaceNav = {
  href: string;
  etiqueta: string;
  descripcion: string;
  /** Si está, el enlace solo aparece en el menú de quien tiene el permiso. */
  permiso?: Permiso;
  /** Ícono de línea del menú lateral; sin ícono se usa un círculo. */
  icono?: IconoNav;
  /** Archivo estático (por ejemplo un PDF): se abre como enlace simple en otra pestaña. */
  archivo?: boolean;
};

export const enlacesPublicosPrincipales = [
  {
    href: "/padron",
    etiqueta: "Profesionales habilitados",
    descripcion: "Padrón público de quienes pueden ejercer.",
  },
  {
    href: "/verificar",
    etiqueta: "Verificar matrícula",
    descripcion: "Confirmar una credencial con el código QR.",
  },
  {
    href: "/reservar",
    etiqueta: "Reservar turno (próximamente)",
    descripcion: "La reserva de turnos llega en el próximo entregable.",
  },
] as const satisfies readonly EnlaceNav[];

export const enlacesPublicosSecundarios = [
  {
    href: "/cursos",
    etiqueta: "Cursos",
    descripcion: "Capacitaciones del Colegio, también para otras provincias.",
  },
  {
    href: "/eventos",
    etiqueta: "Eventos",
    descripcion: "Actividades que publique el Colegio.",
  },
  {
    href: "/autoridades",
    etiqueta: "Autoridades",
    descripcion: "Comisión y autoridades.",
  },
  {
    href: "/legislacion",
    etiqueta: "Legislación",
    descripcion: "Normas del ejercicio, incluida la Ley 5784/13.",
  },
] as const satisfies readonly EnlaceNav[];

/**
 * Entregable del 13/12: solo las secciones de las etapas 0, 1 y 3. Las rutas de etapas posteriores siguen
 * existiendo con `PaginaPendiente` y se suman al menú cuando se implementen.
 */
export const enlacesPanel = [
  {
    href: "/panel",
    etiqueta: "Inicio del panel",
    descripcion: "Tareas del Colegio.",
    icono: "inicio",
  },
  {
    href: "/panel/legajos",
    permiso: "profesionales.leer",
    etiqueta: "Legajos",
    descripcion: "Datos y habilitación de cada matriculado.",
    icono: "legajos",
  },
  {
    href: "/panel/documentacion",
    permiso: "documentos.leer",
    etiqueta: "Documentación pendiente",
    descripcion: "Quién presentó y qué falta.",
    icono: "documentacion",
  },
  {
    href: "/panel/credenciales",
    permiso: "credenciales.emitir",
    etiqueta: "Credenciales",
    descripcion: "Credencial con QR de verificación.",
    icono: "credenciales",
  },
  {
    href: "/panel/archivos",
    permiso: "archivos.leer",
    etiqueta: "Archivos",
    descripcion: "Imágenes y documentos subidos por contexto.",
    icono: "archivos",
  },
  {
    href: "/panel/usuarios",
    permiso: "usuarios.leer",
    etiqueta: "Usuarios",
    descripcion: "Validar registros, asignar roles y designar personal.",
    icono: "usuarios",
  },
  {
    href: "/panel/cursos",
    permiso: "contenidos.gestionar",
    etiqueta: "Cursos y eventos",
    descripcion: "Publicar capacitaciones y actividades.",
    icono: "cursos",
  },
  {
    href: "/panel/portal",
    permiso: "contenidos.gestionar",
    etiqueta: "Portal",
    descripcion: "Autoridades y legislación del sitio público.",
    icono: "portal",
  },
] as const satisfies readonly EnlaceNav[];

/** Sección «Otros» del panel: salidas hacia el sitio público. */
export const enlacesOtrosPanel = [
  {
    href: "/",
    etiqueta: "Sitio público",
    descripcion: "Portada pública del Colegio.",
    icono: "sitio",
  },
  {
    href: "/verificar",
    etiqueta: "Verificar matrícula",
    descripcion: "Confirmar una credencial con el código QR.",
    icono: "verificar",
  },
] as const satisfies readonly EnlaceNav[];

export const enlacesProfesional = [
  {
    href: "/profesional",
    etiqueta: "Mi inicio",
    descripcion: "Tareas del matriculado.",
    icono: "inicio",
  },
  {
    href: "/profesional/mi-legajo",
    permiso: "legajo_propio.leer",
    etiqueta: "Mi legajo",
    descripcion: "Datos y documentación propia.",
    icono: "legajos",
  },
  {
    href: "/profesional/mi-credencial",
    permiso: "credencial_propia.leer",
    etiqueta: "Mi credencial",
    descripcion: "Credencial y código QR.",
    icono: "credenciales",
  },
] as const satisfies readonly EnlaceNav[];

/** Sección «Otros» del espacio del profesional. */
export const enlacesOtrosProfesional = [
  {
    href: "/",
    etiqueta: "Sitio público",
    descripcion: "Portada pública del Colegio.",
    icono: "sitio",
  },
  {
    href: URL_REQUISITOS_PDF,
    etiqueta: "Requisitos 2026 (PDF)",
    descripcion: "Requisitos de matriculación 2026.",
    icono: "requisitos",
    archivo: true,
  },
] as const satisfies readonly EnlaceNav[];

export const enlaceIngreso = {
  href: "/ingresar",
  etiqueta: "Ingresar al portal",
  descripcion: "Acceso para el Colegio y los profesionales matriculados.",
} as const satisfies EnlaceNav;
