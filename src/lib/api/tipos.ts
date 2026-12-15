/**
 * DTOs del contrato objetivo de gestion-profesionales-api (specs del backend, etapas 0 y 1).
 * Si el backend cambia un DTO, se ajusta acá y en la API simulada de e2e.
 */
import type { Rol } from "@/lib/auth/roles";

export type Uuid = string;
/** Fecha y hora ISO 8601 en UTC. */
export type FechaHora = string;

/** Listado paginado por cursor opaco. `siguienteCursor` es null en la última página. */
export type Pagina<T> = {
  datos: T[];
  siguienteCursor: string | null;
};

/** Error RFC 9457 (`application/problem+json`) con las extensiones del backend. */
export type Problema = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  codigo?: string;
  requestId?: string;
  errores?: { campo?: string; codigo?: string; mensaje?: string }[];
};

export type Sesion = {
  userId: Uuid;
  tenant: { id: Uuid; slug: string; nombre: string };
  /** Llega como string desde la API; `sesion.ts` descarta códigos desconocidos. */
  roles: Rol[];
  profesionalId: Uuid | null;
  /** Permisos del backend: strings del contrato anterior u objetos `{codigo, alcance}` del runtime. */
  permisos?: (string | { codigo?: unknown; alcance?: unknown })[];
  /**
   * true si la pantalla de primer ingreso (mantener o cambiar la contraseña inicial)
   * todavía no se resolvió. Ausente en el contrato anterior: se trata como false.
   */
  debeOfrecerCambio?: boolean;
};

/** Respuesta de `POST /v1/auth/ingreso` (identificador + contraseña propia). */
export type SesionIngreso = {
  accessToken: string;
  expiraEn: FechaHora;
  debeOfrecerCambio: boolean;
};

export const ESTADOS_HABILITACION = ["habilitado", "no_habilitado", "pendiente"] as const;
export type EstadoHabilitacion = (typeof ESTADOS_HABILITACION)[number];

/** Campos de planilla. Su esquema todavía no está definido: se muestran de forma genérica. */
export type DatosLegajo = Record<string, unknown>;

export type Profesional = {
  id: Uuid;
  nombreCompleto: string;
  matricula: string;
  estadoHabilitacion: EstadoHabilitacion;
};

/**
 * Datos personales internos (adenda de campos del legajo, provisional hasta el padrón: P-46).
 * Solo presidencia, secretaría y el propio profesional. Nunca en vistas públicas.
 */
export type DatosPersonales = {
  dni: string | null;
  fechaNacimiento: string | null;
  telefono: string | null;
  email: string | null;
  domicilio: string | null;
};

/** `documentoId` apunta a un `Documento` de la etapa 1 que respalda el ítem. */
export type CursoRealizado = {
  id: Uuid;
  nombre: string;
  institucion: string;
  fecha: string | null;
  horas: number | null;
  documentoId: Uuid | null;
};

export type TituloDiploma = {
  id: Uuid;
  titulo: string;
  institucion: string;
  anio: number | null;
  documentoId: Uuid | null;
};

export type Certificacion = {
  id: Uuid;
  nombre: string;
  institucion: string;
  fecha: string | null;
  anio: number | null;
  detalle: string | null;
  documentoId: Uuid | null;
};

export type Formacion = {
  cursos: CursoRealizado[];
  titulos: TituloDiploma[];
  certificaciones: Certificacion[];
};

/** Formación pública: sin `documentoId`, solo si hay respaldo documental registrado. */
type SinDocumento<T> = Omit<T, "documentoId"> & { respaldoDocumental: boolean };
export type FormacionPublica = {
  cursos: SinDocumento<CursoRealizado>[];
  titulos: SinDocumento<TituloDiploma>[];
  certificaciones: SinDocumento<Certificacion>[];
};

/** Campos opcionales de la adenda: el backend puede no devolverlos todavía. */
export type CamposAdendaLegajo = {
  nombre?: string | null;
  apellido?: string | null;
  fechaAltaMatricula?: string | null;
  fotoUrl?: string | null;
  especialidades?: string[];
  lugarAtencion?: string | null;
};

/** Perfil público del profesional (portal y pacientes): nunca DNI, nacimiento ni contacto. */
export type PerfilPublico = {
  id: Uuid;
  nombreCompleto: string;
  fotoUrl: string | null;
  matricula: string;
  estadoHabilitacion: EstadoHabilitacion;
  especialidades: string[];
  formacion: FormacionPublica;
};

export type ProfesionalDetalle = Profesional &
  CamposAdendaLegajo & {
    /** Solo para presidencia y secretaría; null o ausente para el resto. */
    datosPersonales?: DatosPersonales | null;
    datos: DatosLegajo;
    /** Cuenta vinculada al legajo, o null si todavía no tiene. */
    userId: Uuid | null;
    /** Credencial vigente resumida; el detalle completo sale de `getCredencial`. */
    credencial: { id: Uuid; emitidaEn: FechaHora } | null;
    formacion?: Formacion;
    creadoEn: FechaHora;
    actualizadoEn: FechaHora;
    documentacion: { presentados: number; faltantes: number };
  };

export type ProfesionalAlta = {
  nombreCompleto: string;
  matricula: string;
  estadoHabilitacion?: EstadoHabilitacion;
  datos?: DatosLegajo;
};

export type ProfesionalCambios = Partial<ProfesionalAlta>;

export type FiltrosProfesionales = {
  q?: string;
  estadoHabilitacion?: EstadoHabilitacion;
  limite?: number;
  cursor?: string;
};

export type TipoDocumento = {
  id: Uuid;
  codigo: string;
  nombre: string;
  obligatorio: boolean;
};

export const ESTADOS_DOCUMENTO = ["presentado", "faltante"] as const;
export type EstadoDocumento = (typeof ESTADOS_DOCUMENTO)[number];

export type Documento = {
  id: Uuid;
  profesionalId: Uuid;
  tipoDocumento: { id: Uuid; codigo: string; nombre: string };
  estado: EstadoDocumento;
  anio: number | null;
  presentadoEn: FechaHora | null;
};

export type DocumentoAlta = {
  profesionalId: Uuid;
  tipoDocumentoId: Uuid;
  estado: EstadoDocumento;
  anio?: number;
  presentadoEn?: FechaHora;
};

export type DocumentoCambios = Partial<Pick<DocumentoAlta, "estado" | "anio" | "presentadoEn">>;

export type FiltrosDocumentos = {
  profesionalId?: Uuid;
  tipoDocumentoId?: Uuid;
  estado?: EstadoDocumento;
  anio?: number;
  limite?: number;
  cursor?: string;
};

export type FaltanteProfesional = {
  profesional: { id: Uuid; nombreCompleto: string; matricula: string };
  tiposFaltantes: { id: Uuid; codigo: string; nombre: string }[];
};

export type FiltrosFaltantes = {
  anio?: number;
  tipoDocumentoId?: Uuid;
  estadoHabilitacion?: EstadoHabilitacion;
  limite?: number;
  cursor?: string;
};

/** Pieza de la credencial: sin DNI, sin vencimiento y sin estado de habilitación. */
export type CredencialDetalle = {
  id: Uuid;
  nombreCompleto: string;
  matricula: string;
  emitidaEn: FechaHora;
  /** URL https armada en el servidor; el token solo viaja como último segmento. */
  urlVerificacion: string;
  fotoUrl: string | null;
};

export type LegajoPropio = CamposAdendaLegajo & {
  id: Uuid;
  nombreCompleto: string;
  matricula: string;
  estadoHabilitacion: EstadoHabilitacion;
  documentacionFaltante: { codigo: string; nombre: string }[];
  datosPersonales?: DatosPersonales | null;
  formacion?: Formacion;
};

/** Respuesta pública del QR: exactamente estos cuatro campos. */
/** Respuesta de `POST /v1/auth/dev/sesion` (solo `AUTH_DRIVER=dev`, `x-solo-desarrollo`). */
export type SesionDev = { accessToken: string; expiraEn: FechaHora };

/** Claves de usuarios ficticios del driver dev (plan del backend, §5). */
export const USUARIOS_DEV = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "profesional",
  "profesional-sin-legajo",
  "paciente",
  "administrador-institucion",
] as const;
export type UsuarioDev = (typeof USUARIOS_DEV)[number];

export type Verificacion = {
  nombreCompleto: string;
  matricula: string;
  habilitado: boolean;
  tenantNombre: string;
};

/** Padrón público (etapa 3): sin `id` y sin datos de contacto. */
export type PadronItem = { nombreCompleto: string; matricula: string };

export type FiltrosPadron = { q?: string; matricula?: string; limite?: number; cursor?: string };

export const TIPOS_CONTENIDO = ["autoridad", "legislacion", "curso", "evento"] as const;
export type TipoContenido = (typeof TIPOS_CONTENIDO)[number];

export type ContenidoPublico = {
  id: Uuid;
  tipo: TipoContenido;
  titulo: string;
  /** Markdown sin HTML crudo. */
  cuerpo: string | null;
  inicio: FechaHora | null;
  fin: FechaHora | null;
  abiertoOtrasProvincias: boolean;
  /**
   * Ruta relativa del backend con la portada pública (curso o evento publicado con imagen),
   * o null. En el sitio se usa a través del proxy `/api/publico/contenidos/[id]/portada`.
   */
  portadaUrl?: string | null;
};

export type Contenido = ContenidoPublico & {
  /** Portada en administración (también en borradores): se ve por el proxy autenticado. */
  portada?: { archivoId: Uuid; urlContenido: string } | null;
  publicado: boolean;
  creadoEn: FechaHora;
  actualizadoEn: FechaHora;
  /** Borrado lógico: solo llega con `incluirEliminados` (roles autorizados). */
  eliminadoEn?: FechaHora | null;
};

export type ContenidoAlta = {
  tipo: TipoContenido;
  titulo: string;
  cuerpo?: string | null;
  inicio?: FechaHora | null;
  fin?: FechaHora | null;
  abiertoOtrasProvincias?: boolean;
  publicado?: boolean;
};

export type ContenidoCambios = Partial<Omit<ContenidoAlta, "tipo">>;

export type FiltrosContenidosPublicos = {
  tipo?: TipoContenido;
  abiertoOtrasProvincias?: boolean;
  vigentes?: boolean;
  limite?: number;
  cursor?: string;
};

export type FiltrosContenidos = {
  tipo?: TipoContenido;
  publicado?: boolean;
  /** Borrado lógico: solo para roles autorizados (propuesto, a alinear con el backend). */
  incluirEliminados?: boolean;
  limite?: number;
  cursor?: string;
};

/** Usuarios y roles (base del entregable; contrato propuesto, a alinear con el backend). */
export const ESTADOS_REGISTRO = ["pendiente", "validado", "rechazado"] as const;
export type EstadoRegistro = (typeof ESTADOS_REGISTRO)[number];

export type UsuarioInstitucion = {
  id: Uuid;
  nombreVisible: string;
  email: string;
  estadoRegistro: EstadoRegistro;
  roles: Rol[];
  profesionalId?: Uuid | null;
  creadoEn?: FechaHora;
};

export type FiltrosUsuarios = {
  estadoRegistro?: EstadoRegistro;
  rol?: Rol;
  q?: string;
  limite?: number;
  cursor?: string;
};

/** Archivos institucionales: metadata en base; el binario se descarga autenticado. */
export const CONTEXTOS_ARCHIVO = [
  "usuarios/foto",
  "profesionales/foto",
  "documentos/legajo",
  "historias-clinicas/imagen",
  "contenidos/curso",
  "contenidos/evento",
  "contenidos/general",
] as const;
export type ContextoArchivo = (typeof CONTEXTOS_ARCHIVO)[number];

export type Archivo = {
  id: Uuid;
  contexto: ContextoArchivo;
  entidadTipo: string | null;
  entidadId: Uuid | null;
  nombreOriginal: string;
  mimeType: string;
  extension: string;
  tamanoBytes: number;
  sha256: string;
  urlContenido: string;
  creadoEn: FechaHora;
  actualizadoEn: FechaHora;
};

export type FiltrosArchivos = {
  contexto?: ContextoArchivo;
  entidadTipo?: string;
  entidadId?: Uuid;
  limite?: number;
};

/** Agregados del tenant (`GET /v1/estadisticas`). Cada bloque es null si falta su permiso de base. */
export type Estadisticas = {
  generadoEn: FechaHora;
  anio: number;
  legajos: {
    total: number;
    porEstado: { habilitado: number; noHabilitado: number; pendiente: number };
    /** Por año de alta de matrícula, ascendente; solo años con datos. */
    altasPorAnio: { anio: number; cantidad: number }[];
    porLocalidad: { localidad: string; cantidad: number }[];
    especialidades: { especialidad: string; cantidad: number }[];
    sinFechaAlta: number;
  } | null;
  credenciales: {
    habilitados: number;
    conCredencialVigente: number;
    sinCredencialVigente: number;
    /** Doce meses continuos hasta el actual (`AAAA-MM`). */
    emitidasPorMes: { mes: string; cantidad: number }[];
  } | null;
  documentacion: {
    anio: number;
    legajosConFaltantes: number;
    legajosCompletos: number;
    faltantesPorTipo: { tipoDocumentoId: Uuid; codigo: string; nombre: string; cantidad: number }[];
  } | null;
  contenidos: {
    porTipo: Record<TipoContenido, { publicados: number; borradores: number }>;
    proximos: number;
    /** Doce meses continuos desde el actual (`AAAA-MM`). */
    actividadesPorMes: { mes: string; cursos: number; eventos: number }[];
  } | null;
  usuarios: {
    total: number;
    porEstado: Partial<Record<EstadoRegistro, number>>;
    porRol: Partial<Record<Rol, number>>;
  } | null;
  actividad: {
    /** Treinta días continuos hasta hoy en Jujuy (`AAAA-MM-DD`). */
    porDia: { dia: string; cantidad: number }[];
    /** Últimas escrituras exitosas, sin diff ni datos personales. */
    recientes: {
      id: Uuid;
      ocurridoEn: FechaHora;
      accion: string;
      recursoTipo: string | null;
      recursoId: Uuid | null;
      actorRoles: string[];
    }[];
  } | null;
};
