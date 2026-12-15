import { conConsulta, rutasApi } from "@/lib/api/rutas";
import type { ClienteApi } from "@/lib/api/cliente";
import { esRol, type Rol } from "@/lib/auth/roles";
import { formacionInternaDe } from "@/lib/legajos/perfil";
import type {
  Contenido,
  ContenidoAlta,
  ContenidoCambios,
  Archivo,
  FiltrosArchivos,
  ContenidoPublico,
  CredencialDetalle,
  Documento,
  DocumentoAlta,
  DocumentoCambios,
  Estadisticas,
  FaltanteProfesional,
  FiltrosContenidos,
  FiltrosContenidosPublicos,
  FiltrosDocumentos,
  FiltrosPadron,
  FiltrosUsuarios,
  UsuarioInstitucion,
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

type ConFormacionCruda<T> = Omit<T, "formacion"> & { formacion?: unknown };

type UsuarioBackend = Record<string, unknown> & {
  userId?: unknown;
  id?: unknown;
  estadoValidacion?: unknown;
  estadoRegistro?: unknown;
};

function mapearUsuario(usuario: UsuarioBackend): UsuarioInstitucion {
  const estado =
    typeof usuario.estadoValidacion === "string"
      ? usuario.estadoValidacion
      : usuario.estadoRegistro;
  return {
    id: String(usuario.userId ?? usuario.id ?? ""),
    nombreVisible: typeof usuario.nombreVisible === "string" ? usuario.nombreVisible : "",
    email: typeof usuario.email === "string" ? usuario.email : "",
    estadoRegistro: ["pendiente", "validado", "rechazado"].includes(String(estado))
      ? (estado as UsuarioInstitucion["estadoRegistro"])
      : "pendiente",
    roles: Array.isArray(usuario.roles) ? usuario.roles.filter(esRol) : [],
    profesionalId: typeof usuario.profesionalId === "string" ? usuario.profesionalId : null,
  };
}

function mapearPaginaUsuarios(pagina: Pagina<UsuarioBackend>): Pagina<UsuarioInstitucion> {
  return { ...pagina, datos: pagina.datos.map(mapearUsuario) };
}

/**
 * Operaciones tipadas de las etapas 0, 1 y 3. Una función por operationId del contrato.
 * `tenant` en las públicas es el slug de la ruta `/v1/publico/{tenantSlug}`.
 */
export function crearRecursosApi(cliente: ClienteApi, tenant = "") {
  const s = cliente.solicitar;
  return {
    getMe: () => s<Sesion>(rutasApi.sesion),
    cambiarContrasena: (contrasenaActual: string, contrasenaNueva: string) =>
      s<void>(rutasApi.cambiarContrasena, {
        method: "POST",
        cuerpo: { contrasenaActual, contrasenaNueva },
      }),
    mantenerContrasenaInicial: () =>
      s<void>(rutasApi.mantenerContrasenaInicial, { method: "POST" }),

    listProfesionales: (filtros: FiltrosProfesionales = {}) =>
      s<Pagina<Profesional>>(conConsulta(rutasApi.profesionales, filtros)),
    getProfesional: async (profesionalId: string) => {
      const profesional = await s<ConFormacionCruda<ProfesionalDetalle>>(
        rutasApi.profesional(profesionalId),
      );
      return { ...profesional, formacion: formacionInternaDe(profesional.formacion) };
    },
    createProfesional: (alta: ProfesionalAlta) =>
      s<ProfesionalDetalle>(rutasApi.profesionales, { method: "POST", cuerpo: alta }),
    updateProfesional: (profesionalId: string, cambios: ProfesionalCambios) =>
      s<ProfesionalDetalle>(rutasApi.profesional(profesionalId), {
        method: "PATCH",
        cuerpo: cambios,
      }),
    getMiLegajo: async () => {
      const legajo = await s<ConFormacionCruda<LegajoPropio>>(rutasApi.miLegajo);
      return { ...legajo, formacion: formacionInternaDe(legajo.formacion) };
    },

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

    listArchivos: (filtros: FiltrosArchivos = {}) =>
      s<{ datos: Archivo[] }>(conConsulta(rutasApi.archivos, filtros)),
    uploadArchivo: (formData: FormData) =>
      s<Archivo>(rutasApi.archivos, { method: "POST", formData }),

    getCredencial: (profesionalId: string) =>
      s<CredencialDetalle>(rutasApi.credencial(profesionalId)),
    issueCredencial: (profesionalId: string, idempotencia?: string) =>
      s<CredencialDetalle>(rutasApi.credencial(profesionalId), { method: "POST", idempotencia }),
    revokeCredencial: (profesionalId: string) =>
      s<void>(rutasApi.revocarCredencial(profesionalId), { method: "POST" }),
    getMiCredencial: () => s<CredencialDetalle>(rutasApi.miCredencial),

    verifyCredencial: (token: string) => s<Verificacion>(rutasApi.verificacion(token)),

    listUsuarios: async (filtros: FiltrosUsuarios = {}) => {
      const { estadoRegistro, ...resto } = filtros;
      const pagina = await s<Pagina<UsuarioBackend>>(
        conConsulta(rutasApi.usuarios, { ...resto, estadoValidacion: estadoRegistro }),
      );
      return mapearPaginaUsuarios(pagina);
    },
    validarUsuario: (usuarioId: string) =>
      s<void>(rutasApi.validarUsuario(usuarioId), {
        method: "POST",
        cuerpo: { resultado: "validado" },
      }),
    rechazarUsuario: (usuarioId: string, motivo?: string) =>
      s<void>(rutasApi.validarUsuario(usuarioId), {
        method: "POST",
        cuerpo: { resultado: "rechazado", ...(motivo ? { motivo } : {}) },
      }),
    asignarRol: (usuarioId: string, rol: Rol) =>
      s<void>(rutasApi.rolesUsuario(usuarioId), { method: "POST", cuerpo: { rol } }),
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

    /** Tablero del panel: cada bloque llega en null si el rol no tiene su permiso de base. */
    getEstadisticas: (consulta: { anio?: number } = {}) =>
      s<Estadisticas>(conConsulta(rutasApi.estadisticas, consulta)),
  };
}

export type RecursosApi = ReturnType<typeof crearRecursosApi>;
