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

export type ProfesionalDetalle = Profesional & {
  datos: DatosLegajo;
  /** Cuenta vinculada al legajo, o null si todavía no tiene. */
  userId: Uuid | null;
  /** Credencial vigente resumida; el detalle completo sale de `getCredencial`. */
  credencial: { id: Uuid; emitidaEn: FechaHora } | null;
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

export type LegajoPropio = {
  id: Uuid;
  nombreCompleto: string;
  matricula: string;
  estadoHabilitacion: EstadoHabilitacion;
  documentacionFaltante: { codigo: string; nombre: string }[];
};

/** Respuesta pública del QR: exactamente estos cuatro campos. */
/** Respuesta de `POST /v1/auth/dev/sesion` (solo `AUTH_DRIVER=dev`, `x-solo-desarrollo`). */
export type SesionDev = { accessToken: string; expiraEn: FechaHora };

/** Claves de usuarios ficticios del driver dev (plan del backend, §5). */
export const USUARIOS_DEV = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "comision",
  "profesional",
  "profesional-sin-legajo",
  "paciente",
  "multi-tenant",
  "secretaria-b",
] as const;
export type UsuarioDev = (typeof USUARIOS_DEV)[number];

export type Verificacion = {
  nombreCompleto: string;
  matricula: string;
  habilitado: boolean;
  tenantNombre: string;
};
