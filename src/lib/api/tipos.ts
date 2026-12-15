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
  /** Extensión del `409 DOCUMENTACION_INCOMPLETA` (RN-1.19): tipos obligatorios sin aprobar. */
  documentosFaltantes?: { codigo: string; nombre: string }[];
};

export type Sesion = {
  userId: Uuid;
  tenant: { id: Uuid; slug: string; nombre: string };
  /** Llega como string desde la API; `sesion.ts` descarta códigos desconocidos. */
  roles: Rol[];
  profesionalId: Uuid | null;
  /** Permisos del backend: strings del contrato anterior u objetos `{codigo, alcance}` del runtime. */
  permisos?: (string | { codigo?: unknown; alcance?: unknown })[];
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

/**
 * Tipos de formación del legajo (reunión 2026-12-13, RN-1.21 del backend):
 * reemplazan a `curso`/`titulo`/`certificacion` del diseño de la adenda.
 */
export const TIPOS_FORMACION = ["especializacion", "diploma", "curso", "otro"] as const;
export type TipoFormacion = (typeof TIPOS_FORMACION)[number];

export const ESTADOS_VALIDACION_FORMACION = ["pendiente", "validada"] as const;
export type EstadoValidacionFormacion = (typeof ESTADOS_VALIDACION_FORMACION)[number];

/**
 * Ítem de formación, como lo devuelve el backend runtime: lista plana discriminada
 * por `tipo`. `documentoId` apunta a un `Documento` de la etapa 1 que respalda el ítem.
 * La validación (reunión 2026-12-13) la hace el personal contra un respaldo aprobado.
 */
export type Formacion = {
  id: Uuid;
  tipo: TipoFormacion;
  titulo: string;
  institucion: string;
  fecha: string | null;
  anio: number | null;
  /** Solo en cursos. */
  horas: number | null;
  detalle: string | null;
  documentoId: Uuid | null;
  tieneRespaldo: boolean;
  estadoValidacion: EstadoValidacionFormacion;
  validadaEn: FechaHora | null;
};

/** Formación pública: sin `documentoId`; el backend solo expone ítems validados. */
export type FormacionPublica = Omit<Formacion, "documentoId" | "estadoValidacion" | "validadaEn">;

export type FormacionAlta = {
  tipo: TipoFormacion;
  titulo: string;
  institucion: string;
  fecha?: string;
  anio?: number;
  horas?: number;
  detalle?: string;
  documentoId?: Uuid;
};

export type FormacionCambios = Partial<FormacionAlta>;

/** Campos opcionales de la adenda: el backend puede no devolverlos todavía. */
export type CamposAdendaLegajo = {
  nombre?: string | null;
  apellido?: string | null;
  fechaAltaMatricula?: string | null;
  fotoUrl?: string | null;
  lugarAtencion?: string | null;
};

/** Perfil público del profesional (portal y pacientes): nunca DNI, nacimiento ni contacto. */
export type PerfilPublico = {
  id: Uuid;
  nombreCompleto: string;
  fotoUrl: string | null;
  matricula: string;
  estadoHabilitacion: EstadoHabilitacion;
  /** Solo ítems validados por el personal; sin especialidades hasta la etapa 9 (RN-3.22). */
  formacion: FormacionPublica[];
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
    formacion?: Formacion[];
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

/**
 * Circuito de revisión de la reunión 2026-12-13 (RN-1.15 del backend).
 * «Faltante» ya no es una fila: es la ausencia de documento activo para el tipo
 * y se deriva con `SituacionDocumento` (RN-1.18).
 */
export const ESTADOS_DOCUMENTO = ["presentado", "aprobado", "observado", "rechazado"] as const;
export type EstadoDocumento = (typeof ESTADOS_DOCUMENTO)[number];

/** Situación de un tipo obligatorio sin aprobar, derivada en el servidor (RN-1.18). */
export const SITUACIONES_DOCUMENTO = [
  "sin_presentar",
  "en_revision",
  "observado",
  "rechazado",
] as const;
export type SituacionDocumento = (typeof SITUACIONES_DOCUMENTO)[number];

export type Documento = {
  id: Uuid;
  profesionalId: Uuid;
  tipoDocumento: { id: Uuid; codigo: string; nombre: string };
  estado: EstadoDocumento;
  anio: number | null;
  presentadoEn: FechaHora | null;
  /** Respaldo digital en `/v1/archivos` con contexto `documentos/legajo`, o null. */
  archivoId: Uuid | null;
  /** Motivo de la última observación o rechazo, visible también para el profesional. */
  motivoRevision: string | null;
  revisadoEn: FechaHora | null;
};

/** Alta administrativa por el personal: entra siempre en `presentado` (RN-1.15). */
export type DocumentoAlta = {
  profesionalId: Uuid;
  tipoDocumentoId: Uuid;
  anio?: number;
  presentadoEn?: FechaHora;
  archivoId?: Uuid;
};

/** Corrección de metadatos por el personal; las transiciones van por los endpoints de revisión. */
export type DocumentoCambios = Partial<Pick<DocumentoAlta, "anio" | "presentadoEn" | "archivoId">>;

/** Presentación propia del profesional (`POST /v1/profesionales/yo/documentos`). */
export type DocumentoPresentacion = {
  tipoDocumentoId: Uuid;
  anio?: number;
  archivoId?: Uuid;
};

/** Re-presentación sobre un observado: vuelve a `presentado` (PATCH propio). */
export type DocumentoRePresentacion = { archivoId: Uuid };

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
  documentacionFaltante: { codigo: string; nombre: string; situacion?: SituacionDocumento }[];
  datosPersonales?: DatosPersonales | null;
  formacion?: Formacion[];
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

/* === Reunión 2026-12-13: panel de inicio, exportación, matriculación y sugerencias === */

/** Entrada de actividad reciente del panel: solo tipo, cuándo y legajo afectado (RN-1.22). */
export type ActividadReciente = {
  tipo: string;
  ocurridoEn: FechaHora;
  profesional: { id: Uuid; nombreCompleto: string; matricula: string } | null;
};

/** `GET /v1/panel/resumen` — vista operativa de presidencia y secretaría, no la auditoría. */
export type PanelResumen = {
  generadoEn: FechaHora;
  matriculados: {
    registrados: number;
    habilitados: number;
    noHabilitados: number;
    pendientes: number;
  };
  documentacion: {
    incompletos: number;
    presentacionesEnRevision: number;
  };
  actividadReciente: ActividadReciente[];
};

/** Ítem de `GET /v1/panel/documentacion-faltante` (bandeja del circuito de revisión). */
export type ProfesionalDocumentacionPendiente = {
  profesional: {
    id: Uuid;
    nombreCompleto: string;
    matricula: string;
    estadoHabilitacion: EstadoHabilitacion;
  };
  sinPresentar: number;
  enRevision: number;
  observados: number;
  rechazados: number;
  tiposPendientes: { id: Uuid; codigo: string; nombre: string; situacion: SituacionDocumento }[];
};

export const ESTADOS_SOLICITUD_MATRICULACION = [
  "nueva",
  "observada",
  "aprobada",
  "rechazada",
] as const;
export type EstadoSolicitudMatriculacion = (typeof ESTADOS_SOLICITUD_MATRICULACION)[number];

/** Documento de respaldo declarado en la solicitud (se declara, no se sube: RN-3.13). */
export type DocumentoDeclarado = { tipo: string; detalle?: string };

/** Solicitud de matriculación de recién egresados (etapa 3, reunión 2026-12-13). */
export type SolicitudMatriculacion = {
  id: Uuid;
  nombreCompleto: string;
  email: string;
  telefono: string;
  documentos: DocumentoDeclarado[];
  estado: EstadoSolicitudMatriculacion;
  motivoResolucion: string | null;
  /** Legajo creado al aprobar, o null. */
  profesionalId: Uuid | null;
  creadoEn: FechaHora;
  resueltaEn: FechaHora | null;
};

/** Envío público: sin cuenta, con `Idempotency-Key` y respuesta uniforme (RN-3.11/3.14). */
export type SolicitudMatriculacionAlta = {
  nombreCompleto: string;
  email: string;
  telefono: string;
  documentos: DocumentoDeclarado[];
};

export type ResolucionSolicitud =
  | { resolucion: "aprobada"; matricula: string; motivo?: string }
  | { resolucion: "observada" | "rechazada"; motivo: string };

export const ESTADOS_SUGERENCIA = ["nueva", "en_revision", "respondida", "cerrada"] as const;
export type EstadoSugerencia = (typeof ESTADOS_SUGERENCIA)[number];

export const TIPOS_SUGERENCIA = ["queja", "sugerencia"] as const;
export type TipoSugerencia = (typeof TIPOS_SUGERENCIA)[number];

/** Queja o sugerencia interna para la comisión directiva (anexo de la etapa 3). */
export type Sugerencia = {
  id: Uuid;
  tipo: TipoSugerencia;
  texto: string;
  estado: EstadoSugerencia;
  /** El autor lo decide la configuración del tenant en el backend; puede venir omitido. */
  autor?: { nombreCompleto: string; matricula: string } | null;
  respuesta: string | null;
  creadoEn: FechaHora;
  respondidaEn: FechaHora | null;
};
