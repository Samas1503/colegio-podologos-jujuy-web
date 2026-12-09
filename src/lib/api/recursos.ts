import { conConsulta, rutasApi } from "@/lib/api/rutas";
import type { ClienteApi } from "@/lib/api/cliente";
import type { Rol } from "@/lib/auth/roles";
import type {
  Contenido,
  ContenidoAlta,
  ContenidoCambios,
  ContenidoPublico,
  CredencialDetalle,
  Documento,
  DocumentoAlta,
  DocumentoCambios,
  FaltanteProfesional,
  FiltrosContenidos,
  FiltrosContenidosPublicos,
  FiltrosDocumentos,
  FiltrosPadron,
  FiltrosUsuarios,
  UsuarioInstitucion,
  Formacion,
  FiltrosFaltantes,
  FiltrosProfesionales,
  LegajoPropio,
  PadronItem,
  Pagina,
  PerfilPublico,
  Profesional,
  ProfesionalAlta,
  ProfesionalCambios,
  ProfesionalDetalle,
  Sesion,
  TipoDocumento,
  Verificacion,
} from "@/lib/api/tipos";

/**
 * Operaciones tipadas de las etapas 0, 1 y 3. Una función por operationId del contrato.
 * `tenant` en las públicas es el slug de la ruta `/v1/publico/{tenantSlug}`.
 */
export function crearRecursosApi(cliente: ClienteApi, tenant = "") {
  const s = cliente.solicitar;
  return {
    getMe: () => s<Sesion>(rutasApi.sesion),

    listProfesionales: (filtros: FiltrosProfesionales = {}) =>
      s<Pagina<Profesional>>(conConsulta(rutasApi.profesionales, filtros)),
    getProfesional: (profesionalId: string) =>
      s<ProfesionalDetalle>(rutasApi.profesional(profesionalId)),
    createProfesional: (alta: ProfesionalAlta) =>
      s<ProfesionalDetalle>(rutasApi.profesionales, { method: "POST", cuerpo: alta }),
    updateProfesional: (profesionalId: string, cambios: ProfesionalCambios) =>
      s<ProfesionalDetalle>(rutasApi.profesional(profesionalId), {
        method: "PATCH",
        cuerpo: cambios,
      }),
    getMiLegajo: () => s<LegajoPropio>(rutasApi.miLegajo),

    listTiposDocumento: (consulta: { limite?: number; cursor?: string } = {}) =>
      s<Pagina<TipoDocumento>>(conConsulta(rutasApi.tiposDocumento, consulta)),
    listDocumentos: (filtros: FiltrosDocumentos = {}) =>
      s<Pagina<Documento>>(conConsulta(rutasApi.documentos, filtros)),
    createDocumento: (alta: DocumentoAlta) =>
      s<Documento>(rutasApi.documentos, { method: "POST", cuerpo: alta }),
    updateDocumento: (documentoId: string, cambios: DocumentoCambios) =>
      s<Documento>(rutasApi.documento(documentoId), { method: "PATCH", cuerpo: cambios }),
    listDocumentosFaltantes: (filtros: FiltrosFaltantes = {}) =>
      s<Pagina<FaltanteProfesional>>(conConsulta(rutasApi.documentosFaltantes, filtros)),

    getCredencial: (profesionalId: string) =>
      s<CredencialDetalle>(rutasApi.credencial(profesionalId)),
    issueCredencial: (profesionalId: string, idempotencia?: string) =>
      s<CredencialDetalle>(rutasApi.credencial(profesionalId), { method: "POST", idempotencia }),
    revokeCredencial: (profesionalId: string) =>
      s<void>(rutasApi.revocarCredencial(profesionalId), { method: "POST" }),
    getMiCredencial: () => s<CredencialDetalle>(rutasApi.miCredencial),

    getFormacion: (profesionalId: string) => s<Formacion>(rutasApi.formacion(profesionalId)),

    verifyCredencial: (token: string) => s<Verificacion>(rutasApi.verificacion(token)),

    listUsuarios: (filtros: FiltrosUsuarios = {}) =>
      s<Pagina<UsuarioInstitucion>>(conConsulta(rutasApi.usuarios, filtros)),
    validarUsuario: (usuarioId: string) =>
      s<UsuarioInstitucion>(rutasApi.validarUsuario(usuarioId), { method: "POST" }),
    rechazarUsuario: (usuarioId: string, motivo?: string) =>
      s<UsuarioInstitucion>(rutasApi.rechazarUsuario(usuarioId), {
        method: "POST",
        cuerpo: motivo ? { motivo } : undefined,
      }),
    asignarRol: (usuarioId: string, rol: Rol) =>
      s<UsuarioInstitucion>(rutasApi.rolesUsuario(usuarioId), { method: "POST", cuerpo: { rol } }),
    /** Retiro lógico del rol (borrado lógico de la asignación). */
    retirarRol: (usuarioId: string, rol: Rol) =>
      s<void>(rutasApi.rolUsuario(usuarioId, rol), { method: "DELETE" }),

    listContenidos: (filtros: FiltrosContenidos = {}) =>
      s<Pagina<Contenido>>(conConsulta(rutasApi.contenidos, filtros)),
    getContenido: (contenidoId: string) => s<Contenido>(rutasApi.contenido(contenidoId)),
    createContenido: (alta: ContenidoAlta) =>
      s<Contenido>(rutasApi.contenidos, { method: "POST", cuerpo: alta }),
    updateContenido: (contenidoId: string, cambios: ContenidoCambios) =>
      s<Contenido>(rutasApi.contenido(contenidoId), { method: "PATCH", cuerpo: cambios }),
    /** Borrado lógico: el backend marca `eliminado_en`; se puede restaurar. */
    deleteContenido: (contenidoId: string, motivo?: string) =>
      s<void>(rutasApi.contenido(contenidoId), {
        method: "DELETE",
        cuerpo: motivo ? { motivo } : undefined,
      }),
    restoreContenido: (contenidoId: string) =>
      s<Contenido>(rutasApi.restaurarContenido(contenidoId), { method: "POST" }),

    getPadronPublico: (filtros: FiltrosPadron = {}) =>
      s<Pagina<PadronItem>>(conConsulta(rutasApi.padronPublico(tenant), filtros)),
    listContenidosPublicos: (filtros: FiltrosContenidosPublicos = {}) =>
      s<Pagina<ContenidoPublico>>(conConsulta(rutasApi.contenidosPublicos(tenant), filtros)),
    getContenidoPublico: (contenidoId: string) =>
      s<ContenidoPublico>(rutasApi.contenidoPublico(tenant, contenidoId)),
    getPerfilPublico: (profesionalId: string) =>
      s<PerfilPublico>(rutasApi.perfilPublico(tenant, profesionalId)),
  };
}

export type RecursosApi = ReturnType<typeof crearRecursosApi>;
