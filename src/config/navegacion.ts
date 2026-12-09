export type EnlaceNav = {
  href: string;
  etiqueta: string;
  descripcion: string;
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
    etiqueta: "Reservar turno",
    descripcion: "Pedir un turno con el DNI.",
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
  },
  {
    href: "/panel/legajos",
    etiqueta: "Legajos",
    descripcion: "Datos y habilitación de cada matriculado.",
  },
  {
    href: "/panel/documentacion",
    etiqueta: "Documentación pendiente",
    descripcion: "Quién presentó y qué falta.",
  },
  {
    href: "/panel/credenciales",
    etiqueta: "Credenciales",
    descripcion: "Credencial con QR de verificación.",
  },
  {
    href: "/panel/cursos",
    etiqueta: "Cursos y eventos",
    descripcion: "Publicar capacitaciones y actividades.",
  },
  {
    href: "/panel/portal",
    etiqueta: "Portal",
    descripcion: "Autoridades y legislación del sitio público.",
  },
] as const satisfies readonly EnlaceNav[];

export const enlacesProfesional = [
  {
    href: "/profesional",
    etiqueta: "Mi inicio",
    descripcion: "Tareas del matriculado.",
  },
  {
    href: "/profesional/mi-legajo",
    etiqueta: "Mi legajo",
    descripcion: "Datos y documentación propia.",
  },
  {
    href: "/profesional/mi-credencial",
    etiqueta: "Mi credencial",
    descripcion: "Credencial y código QR.",
  },
] as const satisfies readonly EnlaceNav[];

export const enlaceIngreso = {
  href: "/ingresar",
  etiqueta: "Ingresar al portal",
  descripcion: "Acceso para el Colegio y los profesionales matriculados.",
} as const satisfies EnlaceNav;
