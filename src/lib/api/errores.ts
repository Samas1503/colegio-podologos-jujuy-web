import type { Problema } from "@/lib/api/tipos";

/** Código propio del frontend cuando la API no respondió (red caída, DNS, CORS). */
export const SIN_CONEXION = "SIN_CONEXION";

export class ErrorApi extends Error {
  readonly estado: number;
  readonly ruta: string;
  readonly codigo: string | null;
  readonly requestId: string | null;
  readonly problema: Problema | null;

  constructor(estado: number, ruta: string, problema: Problema | null = null) {
    super(
      `La API respondió ${estado} en ${ruta}${problema?.codigo ? ` (${problema.codigo})` : ""}`,
    );
    this.name = "ErrorApi";
    this.estado = estado;
    this.ruta = ruta;
    this.problema = problema;
    this.codigo = problema?.codigo ?? null;
    this.requestId = problema?.requestId ?? null;
  }
}

export function esErrorApi(error: unknown): error is ErrorApi {
  return error instanceof ErrorApi;
}

/**
 * Normaliza el cuerpo de error. Acepta `problem+json` y el formato actual de NestJS
 * (`{ statusCode, message, error }`), que se usa hasta que el backend publique `Problema`.
 */
export function leerProblema(cuerpo: unknown, estado: number): Problema | null {
  if (!cuerpo || typeof cuerpo !== "object") return null;
  const c = cuerpo as Record<string, unknown>;
  const texto = (valor: unknown) => (typeof valor === "string" ? valor : undefined);
  const mensajeNest = Array.isArray(c.message) ? c.message.join("; ") : texto(c.message);
  return {
    type: texto(c.type),
    title: texto(c.title) ?? texto(c.error),
    status: typeof c.status === "number" ? c.status : estado,
    detail: texto(c.detail) ?? mensajeNest,
    instance: texto(c.instance),
    codigo: texto(c.codigo) ?? texto(c.code),
    requestId: texto(c.requestId),
    errores: Array.isArray(c.errores) ? (c.errores as Problema["errores"]) : undefined,
    // Extensión del 409 DOCUMENTACION_INCOMPLETA (RN-1.19): la lista de tipos sin aprobar.
    documentosFaltantes: Array.isArray(c.documentosFaltantes)
      ? (c.documentosFaltantes as Problema["documentosFaltantes"])
      : undefined,
  };
}

const MENSAJES_POR_CODIGO: Record<string, string> = {
  NO_AUTENTICADO: "Su sesión terminó. Ingrese de nuevo para continuar.",
  SIN_PERMISO:
    "No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.",
  NO_ENCONTRADO: "No encontramos lo que buscaba. Puede haber sido dado de baja.",
  MATRICULA_DUPLICADA: "Ya existe un legajo con esa matrícula.",
  DOCUMENTO_DUPLICADO: "Ese documento ya está registrado para ese año.",
  CODIGO_DUPLICADO: "Ya existe un tipo de documento con ese código.",
  PROFESIONAL_NO_VINCULADO:
    "Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.",
  CONFIGURACION_INCOMPLETA:
    "Falta configurar la dirección de verificación del Colegio. Avísele a quien administra el sistema.",
  DEMASIADAS_SOLICITUDES:
    "Hubo demasiadas consultas seguidas. Espere un momento e intente de nuevo.",
  TENANT_REQUERIDO: "No pudimos identificar la institución. Avísele a quien administra el sistema.",
  SOLICITUD_INVALIDA: "Revise los datos ingresados e intente de nuevo.",
  CREDENCIALES_INVALIDAS: "El correo o la contraseña no son correctos.",
  DOCUMENTACION_INCOMPLETA:
    "No se puede emitir la credencial: falta aprobar documentación obligatoria.",
  TRANSICION_INVALIDA: "Este documento ya fue revisado. Se actualizó el estado.",
  REFERENCIA_INVALIDA: "El archivo no se puede usar para este documento. Subilo de nuevo.",
  RESPALDO_NO_APROBADO: "Primero tiene que estar aprobado el documento de respaldo.",
  SOLICITUD_YA_RESUELTA: "Esta solicitud ya fue resuelta.",
  ESTADO_INVALIDO: "Ese cambio de estado no corresponde. Actualice la página e intente de nuevo.",
  [SIN_CONEXION]: "No pudimos comunicarnos con el sistema. Revise su conexión e intente de nuevo.",
};

const MENSAJES_POR_ESTADO: Record<number, string> = {
  400: MENSAJES_POR_CODIGO.SOLICITUD_INVALIDA,
  401: MENSAJES_POR_CODIGO.NO_AUTENTICADO,
  403: MENSAJES_POR_CODIGO.SIN_PERMISO,
  404: MENSAJES_POR_CODIGO.NO_ENCONTRADO,
  429: MENSAJES_POR_CODIGO.DEMASIADAS_SOLICITUDES,
};

/**
 * Mensaje en español para la interfaz. Nunca muestra el `detail` crudo de la API,
 * que puede venir en inglés o con datos internos. `porDefecto` es el texto de la pantalla.
 */
export function mensajeDeError(error: unknown, porDefecto: string): string {
  if (!esErrorApi(error)) return porDefecto;
  if (error.codigo && MENSAJES_POR_CODIGO[error.codigo]) return MENSAJES_POR_CODIGO[error.codigo];
  if (error.estado === 0) return MENSAJES_POR_CODIGO[SIN_CONEXION];
  return MENSAJES_POR_ESTADO[error.estado] ?? porDefecto;
}

export type ClaseDeError = "sin-sesion" | "sin-permiso" | "no-encontrado" | "otro";

/** Clasifica para elegir el estado de la pantalla. `PROFESIONAL_NO_VINCULADO` queda como «otro». */
export function claseDeError(error: unknown): ClaseDeError {
  if (!esErrorApi(error)) return "otro";
  if (error.estado === 401) return "sin-sesion";
  if (error.estado === 403 && error.codigo !== "PROFESIONAL_NO_VINCULADO") return "sin-permiso";
  if (error.estado === 404) return "no-encontrado";
  return "otro";
}
