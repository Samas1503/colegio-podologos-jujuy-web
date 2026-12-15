/**
 * Rutas del contrato objetivo bajo /v1 (specs del backend, etapas 0 y 1).
 * Etapas 0, 1 y 3, más la adenda de campos del legajo (`formacion`, `perfilPublico`: propuestas).
 * Las de etapas posteriores se agregan cuando se implementen.
 */
const id = (valor: string) => encodeURIComponent(valor);

export const rutasApi = {
  sesion: "/v1/auth/me",
  ingreso: "/v1/auth/ingreso",
  cambiarContrasena: "/v1/auth/cambiar-contrasena",
  mantenerContrasenaInicial: "/v1/auth/mantener-contrasena-inicial",
  tenantActual: "/v1/tenants/actual",
  profesionales: "/v1/profesionales",
  profesional: (profesionalId: string) => `/v1/profesionales/${id(profesionalId)}`,
  miLegajo: "/v1/profesionales/yo",
  miCredencial: "/v1/profesionales/yo/credencial",
  credencial: (profesionalId: string) => `/v1/profesionales/${id(profesionalId)}/credencial`,
  revocarCredencial: (profesionalId: string) =>
    `/v1/profesionales/${id(profesionalId)}/credencial/revocar`,
  tiposDocumento: "/v1/tipos-documento",
  tipoDocumento: (tipoDocumentoId: string) => `/v1/tipos-documento/${id(tipoDocumentoId)}`,
  documentos: "/v1/documentos",
  documento: (documentoId: string) => `/v1/documentos/${id(documentoId)}`,
  documentosFaltantes: "/v1/documentos/faltantes",
  archivos: "/v1/archivos",
  archivo: (archivoId: string) => `/v1/archivos/${id(archivoId)}`,
  contenidoArchivo: (archivoId: string) => `/v1/archivos/${id(archivoId)}/contenido`,
  formacion: (profesionalId: string) => `/v1/profesionales/${id(profesionalId)}/formacion`,
  verificacion: (token: string) => `/v1/verificacion/${id(token)}`,
  usuarios: "/v1/usuarios",
  validarUsuario: (usuarioId: string) => `/v1/usuarios/${id(usuarioId)}/validar`,
  rolesUsuario: (usuarioId: string) => `/v1/usuarios/${id(usuarioId)}/roles`,
  rolUsuario: (usuarioId: string, rol: string) => `/v1/usuarios/${id(usuarioId)}/roles/${id(rol)}`,
  contenidos: "/v1/contenidos",
  contenido: (contenidoId: string) => `/v1/contenidos/${id(contenidoId)}`,
  restaurarContenido: (contenidoId: string) => `/v1/contenidos/${id(contenidoId)}/restaurar`,
  padronPublico: (tenant: string) => `/v1/publico/${id(tenant)}/padron`,
  contenidosPublicos: (tenant: string) => `/v1/publico/${id(tenant)}/contenidos`,
  contenidoPublico: (tenant: string, contenidoId: string) =>
    `/v1/publico/${id(tenant)}/contenidos/${id(contenidoId)}`,
  portadaContenidoPublico: (tenant: string, contenidoId: string) =>
    `/v1/publico/${id(tenant)}/contenidos/${id(contenidoId)}/portada`,
  estadisticas: "/v1/estadisticas",
  perfilPublico: (tenant: string, profesionalId: string) =>
    `/v1/publico/${id(tenant)}/profesionales/${id(profesionalId)}`,
} as const;

type ValorConsulta = string | number | boolean | null | undefined;

/** Agrega una query sin claves vacías. El orden de las claves es el del objeto. */
export function conConsulta(ruta: string, consulta?: Record<string, ValorConsulta>) {
  if (!consulta) return ruta;
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(consulta)) {
    if (valor === undefined || valor === null || valor === "") continue;
    parametros.set(clave, String(valor));
  }
  const texto = parametros.toString();
  return texto ? `${ruta}?${texto}` : ruta;
}
