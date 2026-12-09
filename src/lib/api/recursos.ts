import { conConsulta, rutasApi } from "@/lib/api/rutas";
import type { ClienteApi } from "@/lib/api/cliente";
import type {
  CredencialDetalle,
  Documento,
  DocumentoAlta,
  DocumentoCambios,
  FaltanteProfesional,
  FiltrosDocumentos,
  FiltrosFaltantes,
  FiltrosProfesionales,
  LegajoPropio,
  Pagina,
  Profesional,
  ProfesionalAlta,
  ProfesionalCambios,
  ProfesionalDetalle,
  Sesion,
  TipoDocumento,
  Verificacion,
} from "@/lib/api/tipos";

/** Operaciones tipadas de las etapas 0 y 1. Una función por operationId del contrato. */
export function crearRecursosApi(cliente: ClienteApi) {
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

    verifyCredencial: (token: string) => s<Verificacion>(rutasApi.verificacion(token)),
  };
}

export type RecursosApi = ReturnType<typeof crearRecursosApi>;
