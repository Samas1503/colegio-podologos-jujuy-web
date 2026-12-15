// API simulada para Playwright. Imita el contrato objetivo de las etapas 0 y 1 del backend
// con datos ficticios. Solo para tests: la app en desarrollo lee el backend real.
import { createServer } from "node:http";
import {
  ID_PROFESIONAL_CON_ERROR,
  Q_CON_ERROR,
  TENANT,
  TIPOS_DOCUMENTO,
  TOKEN_LIMITE,
  USUARIOS,
  crearEstado,
} from "./datos.mjs";

const PUERTO = Number(process.env.PUERTO_API_SIMULADA ?? 3999);
const BASE_VERIFICACION = process.env.BASE_VERIFICACION ?? "http://127.0.0.1:3100/verificar";
const ROLES_LECTURA = ["presidencia", "secretaria", "tesoreria"];
const ROLES_GESTION = ["presidencia", "secretaria"];

let estado = crearEstado();

function enviar(res, status, cuerpo, extra = {}) {
  const headers = { "Cache-Control": "no-store", ...extra };
  if (cuerpo === undefined) {
    res.writeHead(status, headers);
    return res.end();
  }
  const esProblema = status >= 400;
  headers["Content-Type"] = esProblema ? "application/problem+json" : "application/json";
  res.writeHead(status, headers);
  res.end(JSON.stringify(cuerpo));
}

const TITULOS = {
  400: "Solicitud inválida",
  401: "No autenticado",
  403: "Sin permiso",
  404: "No encontrado",
  409: "Conflicto",
  422: "No procesable",
  429: "Demasiadas solicitudes",
  500: "Error interno",
};

function problema(res, status, codigo, extensiones = {}, cabeceras = {}) {
  enviar(
    res,
    status,
    {
      type: "about:blank",
      title: TITULOS[status] ?? "Error",
      status,
      codigo,
      requestId: "00000000-0000-4000-8000-00000000e2e0",
      ...extensiones,
    },
    cabeceras,
  );
}

function cors(req) {
  const origen = req.headers.origin;
  return origen
    ? {
        "Access-Control-Allow-Origin": origen,
        "Access-Control-Allow-Headers":
          "Accept, Content-Type, X-Tenant-Slug, X-Request-Id, Idempotency-Key",
        "Access-Control-Expose-Headers": "X-Request-Id",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        Vary: "Origin",
      }
    : {};
}

async function leerCuerpo(req) {
  const partes = [];
  for await (const parte of req) partes.push(parte);
  const texto = Buffer.concat(partes).toString("utf8");
  return texto ? JSON.parse(texto) : undefined;
}

/**
 * `multipart/form-data` mínimo para `POST /v1/archivos`: campos de texto y un
 * archivo por nombre. Suficiente para los e2e (cuerpos chicos, sin anidar).
 */
async function leerFormulario(req) {
  const tipo = req.headers["content-type"] ?? "";
  const m = /boundary=([^;]+)/.exec(tipo);
  if (!m) return {};
  const partes = [];
  for await (const parte of req) partes.push(parte);
  const cuerpo = Buffer.concat(partes).toString("latin1");
  const campos = {};
  for (const segmento of cuerpo.split(`--${m[1]}`)) {
    const i = segmento.indexOf("\r\n\r\n");
    if (i < 0) continue;
    const cabeceras = segmento.slice(0, i);
    const datos = segmento.slice(i + 4).replace(/\r\n$/, "");
    const nombre = /name="([^"]+)"/.exec(cabeceras)?.[1];
    if (!nombre) continue;
    const archivo = /filename="([^"]*)"/.exec(cabeceras)?.[1];
    if (archivo !== undefined) {
      campos[nombre] = {
        nombreOriginal: archivo,
        mimeType: /Content-Type:\s*([^\r\n]+)/i.exec(cabeceras)?.[1]?.trim() ?? null,
        datos: Buffer.from(datos, "latin1"),
      };
    } else {
      campos[nombre] = datos;
    }
  }
  return campos;
}

function sesionDe(req) {
  const auth = req.headers.authorization ?? "";
  const m = /^Bearer simulado\.([a-z-]+)$/.exec(auth);
  if (!m) return null;
  // Estados de cuenta del ingreso con Google (H-0.11/H-0.12): `google-sin-acceso` se
  // resuelve como 403 uniforme en /me y `google-pendiente` como membresía en revisión.
  if (m[1] === "google-sin-acceso") return { sinAcceso: true };
  if (m[1] === "google-pendiente") {
    return {
      userId: "29000000-0000-4000-8000-000000000099",
      tenant: TENANT,
      roles: [],
      profesionalId: null,
      membresia: { estadoValidacion: "pendiente" },
    };
  }
  if (!USUARIOS[m[1]]) return null;
  const u = USUARIOS[m[1]];
  return { userId: u.userId, tenant: TENANT, roles: u.roles, profesionalId: u.profesionalId };
}

const codificar = (n) => Buffer.from(JSON.stringify({ n })).toString("base64url");
function decodificar(c) {
  try {
    const { n } = JSON.parse(Buffer.from(c, "base64url").toString("utf8"));
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function paginar(res, filas, url, extra = {}) {
  const limite = Math.min(100, Math.max(1, Number(url.searchParams.get("limite") ?? 50) || 50));
  const cursor = url.searchParams.get("cursor");
  const desde = cursor ? decodificar(cursor) : 0;
  if (desde === null) return problema(res, 400, "SOLICITUD_INVALIDA");
  const datos = filas.slice(desde, desde + limite);
  const siguiente = desde + limite < filas.length ? codificar(desde + limite) : null;
  enviar(res, 200, { datos, siguienteCursor: siguiente }, extra);
}

const resumen = ({ id, nombreCompleto, matricula, estadoHabilitacion }) => ({
  id,
  nombreCompleto,
  matricula,
  estadoHabilitacion,
});

// RN-1.18: un tipo obligatorio está «sin aprobar» cuando no hay ningún documento
// aprobado de ese tipo. La situación lo cuenta en texto: en revisión si hay una
// presentación esperando, observado o rechazado si la última revisión terminó así,
// o sin presentar si nunca hubo una fila activa.
function faltantesDe(profesionalId) {
  const docs = estado.documentos.filter((d) => d.profesionalId === profesionalId);
  return TIPOS_DOCUMENTO.filter(
    (t) =>
      t.obligatorio && !docs.some((d) => d.tipoDocumento.id === t.id && d.estado === "aprobado"),
  ).map((t) => {
    const delTipo = docs.filter((d) => d.tipoDocumento.id === t.id);
    let situacion = "sin_presentar";
    if (delTipo.some((d) => d.estado === "presentado")) situacion = "en_revision";
    else if (delTipo.some((d) => d.estado === "observado")) situacion = "observado";
    else if (delTipo.some((d) => d.estado === "rechazado")) situacion = "rechazado";
    return { ...t, situacion };
  });
}

// Datos personales solo para presidencia y secretaría (o el propio profesional en /yo).
function detalle(p, sesion) {
  const docs = estado.documentos.filter((d) => d.profesionalId === p.id);
  const cred = estado.credenciales.get(p.id);
  const verPersonales = sesion && sesion.roles.some((r) => ROLES_GESTION.includes(r));
  return {
    ...resumen(p),
    nombre: p.nombre,
    apellido: p.apellido,
    fechaAltaMatricula: p.fechaAltaMatricula,
    fotoUrl: p.fotoUrl,
    lugarAtencion: p.lugarAtencion,
    datosPersonales: verPersonales ? p.datosPersonales : null,
    datos: p.datos,
    userId: p.userId,
    creadoEn: p.creadoEn,
    actualizadoEn: p.actualizadoEn,
    documentacion: {
      presentados: docs.filter((d) => d.estado !== "rechazado").length,
      faltantes: faltantesDe(p.id).length,
    },
    credencial: cred ? { id: cred.id, emitidaEn: cred.emitidaEn } : null,
    formacion: estado.formacion.get(p.id) ?? [],
  };
}

function credencialDetalle(p) {
  const c = estado.credenciales.get(p.id);
  return (
    c && {
      id: c.id,
      nombreCompleto: p.nombreCompleto,
      matricula: p.matricula,
      emitidaEn: c.emitidaEn,
      urlVerificacion: `${BASE_VERIFICACION}/${c.token}`,
      fotoUrl: null,
    }
  );
}

function nuevoToken() {
  estado.contadorCredenciales += 1;
  return `tokenEmitidoEnPrueba${String(estado.contadorCredenciales).padStart(23, "0")}`;
}

// Formación interna: lista plana por ítem, como la devuelve el backend runtime.
const formacionPlanaDe = (id) =>
  (estado.formacion.get(id) ?? []).map(({ profesionalId, ...item }) => item);
// Formación pública: solo ítems validados, sin documentoId ni estado de validación (RN-1.21).
function formacionPublica(id) {
  return (estado.formacion.get(id) ?? [])
    .filter((item) => item.estadoValidacion === "validada")
    .map(({ profesionalId, documentoId, estadoValidacion, validadaEn, ...item }) => item);
}
const contenidoPublicoDe = ({
  id,
  tipo,
  titulo,
  cuerpo,
  inicio,
  fin,
  abiertoOtrasProvincias,
  portada,
}) => ({
  id,
  tipo,
  titulo,
  cuerpo,
  inicio,
  fin,
  abiertoOtrasProvincias,
  portadaUrl: portada ? `/v1/publico/${TENANT.slug}/contenidos/${id}/portada` : null,
});
const visiblePublico = (c) => c.publicado && !c.eliminadoEn;
const HTML_PELIGROSO = /<script|<iframe|javascript:/i;

const permitido = (sesion, roles) => sesion.roles.some((r) => roles.includes(r));

/** Evento de dominio del panel: solo tipo, cuándo y legajo afectado (RN-1.22). */
function registrarActividad(tipo, profesionalId) {
  estado.actividad.unshift({
    tipo,
    ocurridoEn: new Date().toISOString(),
    profesionalId: profesionalId ?? null,
  });
  if (estado.actividad.length > 50) estado.actividad.length = 50;
}

const ROLES_REVISION = ["presidencia", "secretaria"];
const ROLES_PANEL = ["presidencia", "secretaria"];

const ROLES_TABLERO = ["presidencia", "secretaria", "tesoreria", "administrador_institucion"];
const ROLES_USUARIOS = ["presidencia", "secretaria", "administrador_institucion"];
const ROLES_AUDITORIA = ["presidencia", "administrador_institucion"];

/** Fecha en la hora de Jujuy (UTC−3, sin horario de verano) para agrupar por día o mes. */
const enJujuy = (fecha) => new Date(fecha.getTime() - 3 * 3600 * 1000);
const mesDe = (fecha) => enJujuy(fecha).toISOString().slice(0, 7);
const diaDe = (fecha) => enJujuy(fecha).toISOString().slice(0, 10);

/** `cantidad` meses continuos (AAAA-MM) desde el mes de `ahora` más `desde` meses. */
function meses(ahora, desde, cantidad) {
  const base = enJujuy(ahora);
  return Array.from({ length: cantidad }, (_, i) => {
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + desde + i, 1));
    return d.toISOString().slice(0, 7);
  });
}

function contar(lista, clave) {
  const conteo = new Map();
  for (const item of lista) {
    const k = clave(item);
    if (k) conteo.set(k, (conteo.get(k) ?? 0) + 1);
  }
  return [...conteo];
}

/** `GET /v1/estadisticas` simulado: mismos bloques y compuertas por rol que el backend. */
function estadisticasDe(sesion, anio) {
  const ahora = new Date();
  const puede = (roles) => permitido(sesion, roles);
  const profesionales = estado.profesionales;
  const habilitados = profesionales.filter((p) => p.estadoHabilitacion === "habilitado");
  const contenidos = estado.contenidos.filter((c) => !c.eliminadoEn);
  const descendente = (a, b) => b.cantidad - a.cantidad;

  return {
    generadoEn: ahora.toISOString(),
    anio,
    legajos: puede(ROLES_LECTURA)
      ? {
          total: profesionales.length,
          porEstado: {
            habilitado: habilitados.length,
            noHabilitado: profesionales.filter((p) => p.estadoHabilitacion === "no_habilitado")
              .length,
            pendiente: profesionales.filter((p) => p.estadoHabilitacion === "pendiente").length,
          },
          altasPorAnio: contar(profesionales, (p) => p.fechaAltaMatricula?.slice(0, 4))
            .map(([a, cantidad]) => ({ anio: Number(a), cantidad }))
            .sort((a, b) => a.anio - b.anio),
          porLocalidad: contar(profesionales, (p) =>
            p.lugarAtencion ? p.lugarAtencion.split(",").at(-1).trim() : "Sin dato",
          )
            .map(([localidad, cantidad]) => ({ localidad, cantidad }))
            .sort(descendente),
          sinFechaAlta: profesionales.filter((p) => !p.fechaAltaMatricula).length,
        }
      : null,
    credenciales: puede(ROLES_GESTION)
      ? (() => {
          const vigentes = habilitados.filter((p) => estado.credenciales.has(p.id)).length;
          const emitidas = [...estado.credenciales.values()].map((c) =>
            mesDe(new Date(c.emitidaEn)),
          );
          return {
            habilitados: habilitados.length,
            conCredencialVigente: vigentes,
            sinCredencialVigente: habilitados.length - vigentes,
            emitidasPorMes: meses(ahora, -11, 12).map((mes) => ({
              mes,
              cantidad: emitidas.filter((m) => m === mes).length,
            })),
          };
        })()
      : null,
    documentacion: puede(ROLES_LECTURA)
      ? (() => {
          const faltantes = profesionales.map((p) => faltantesDe(p.id));
          const conFaltantes = faltantes.filter((f) => f.length > 0).length;
          return {
            anio,
            legajosConFaltantes: conFaltantes,
            legajosCompletos: profesionales.length - conFaltantes,
            faltantesPorTipo: TIPOS_DOCUMENTO.filter((t) => t.obligatorio)
              .map((t) => ({
                tipoDocumentoId: t.id,
                codigo: t.codigo,
                nombre: t.nombre,
                cantidad: faltantes.filter((f) => f.some((x) => x.id === t.id)).length,
              }))
              .sort(descendente),
          };
        })()
      : null,
    contenidos: puede(ROLES_GESTION)
      ? {
          porTipo: Object.fromEntries(
            ["curso", "evento", "autoridad", "legislacion"].map((tipo) => [
              tipo,
              {
                publicados: contenidos.filter((c) => c.tipo === tipo && c.publicado).length,
                borradores: contenidos.filter((c) => c.tipo === tipo && !c.publicado).length,
              },
            ]),
          ),
          proximos: contenidos.filter(
            (c) =>
              c.publicado &&
              ["curso", "evento"].includes(c.tipo) &&
              (c.fin ?? c.inicio) &&
              Date.parse(c.fin ?? c.inicio) >= ahora.getTime(),
          ).length,
          actividadesPorMes: meses(ahora, 0, 12).map((mes) => {
            const delMes = (tipo) =>
              contenidos.filter(
                (c) =>
                  c.publicado && c.tipo === tipo && c.inicio && mesDe(new Date(c.inicio)) === mes,
              ).length;
            return { mes, cursos: delMes("curso"), eventos: delMes("evento") };
          }),
        }
      : null,
    usuarios: puede(ROLES_USUARIOS)
      ? {
          total: estado.usuarios.length,
          porEstado: Object.fromEntries(contar(estado.usuarios, (u) => u.estadoRegistro)),
          porRol: Object.fromEntries(
            contar(
              estado.usuarios.flatMap((u) => u.roles),
              (r) => r,
            ),
          ),
        }
      : null,
    actividad: puede(ROLES_AUDITORIA)
      ? {
          porDia: Array.from({ length: 30 }, (_, i) => {
            const fecha = new Date(ahora.getTime() - (29 - i) * 86400000);
            return {
              dia: diaDe(fecha),
              cantidad: i % 7 === 3 ? 4 : i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
            };
          }),
          recientes: [
            ["credencial.emitir", "credencial", ["secretaria"], 1],
            ["documento.crear", "documento", ["secretaria"], 26],
            ["contenido.actualizar", "contenido", ["presidencia"], 50],
          ].map(([accion, recursoTipo, actorRoles, horas], i) => ({
            id: `70000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
            ocurridoEn: new Date(ahora.getTime() - horas * 3600 * 1000).toISOString(),
            accion,
            recursoTipo,
            recursoId: null,
            actorRoles,
          })),
        }
      : null,
  };
}

/** PNG de 1×1 píxel para `GET /v1/archivos/{id}/contenido` de imágenes simuladas. */
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function atender(req, res) {
  const url = new URL(req.url, `http://127.0.0.1:${PUERTO}`);
  const ruta = url.pathname.replace(/\/+$/, "") || "/";
  const metodo = req.method;

  if (ruta === "/salud") return enviar(res, 200, { ok: true });
  if (ruta === "/__simulado/reiniciar" && metodo === "POST") {
    estado = crearEstado();
    return enviar(res, 204);
  }

  // Pública: verificación del QR, llamada directa desde el navegador con CORS.
  const mVerif = /^\/v1\/verificacion\/([^/]+)$/.exec(ruta);
  if (mVerif) {
    const extra = { ...cors(req), "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" };
    if (metodo === "OPTIONS") return enviar(res, 204, undefined, extra);
    const token = decodeURIComponent(mVerif[1]);
    if (token === TOKEN_LIMITE)
      return problema(res, 429, "DEMASIADAS_SOLICITUDES", {}, { ...extra, "Retry-After": "60" });
    for (const [profesionalId, c] of estado.credenciales) {
      if (c.token !== token) continue;
      const p = estado.profesionales.find((x) => x.id === profesionalId);
      return enviar(
        res,
        200,
        {
          nombreCompleto: p.nombreCompleto,
          matricula: p.matricula,
          habilitado: p.estadoHabilitacion === "habilitado",
          tenantNombre: TENANT.nombre,
        },
        extra,
      );
    }
    return problema(res, 404, "NO_ENCONTRADO", {}, extra);
  }

  // Portada pública de un curso o evento publicado: los bytes de una imagen, o 404 uniforme.
  const mPortada = /^\/v1\/publico\/([^/]+)\/contenidos\/([^/]+)\/portada$/.exec(ruta);
  if (mPortada && metodo === "GET") {
    const [, slug, contenidoId] = mPortada;
    const c = estado.contenidos.find(
      (x) =>
        x.id === contenidoId &&
        visiblePublico(x) &&
        x.portada &&
        ["curso", "evento"].includes(x.tipo),
    );
    if (slug !== TENANT.slug || !c) return problema(res, 404, "NO_ENCONTRADO");
    res.writeHead(200, {
      "Content-Type": "image/png",
      "Content-Length": PNG_1PX.length,
      "Cache-Control": "public, max-age=300",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
    });
    return res.end(PNG_1PX);
  }

  const mPublico = /^\/v1\/publico\/([^/]+)\/(padron|contenidos|profesionales)(?:\/([^/]+))?$/.exec(
    ruta,
  );
  if (mPublico && metodo === "GET") {
    const [, slug, recurso, recursoId] = mPublico;
    if (slug !== TENANT.slug) return problema(res, 404, "NO_ENCONTRADO");
    if (recurso === "padron" && !recursoId) {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      const matricula = (url.searchParams.get("matricula") ?? "").trim().toLowerCase();
      if (q === Q_CON_ERROR) return problema(res, 500, "ERROR_INTERNO");
      if (q && q.length < 2) return problema(res, 400, "SOLICITUD_INVALIDA");
      const filas = estado.profesionales
        .filter((p) => p.estadoHabilitacion === "habilitado" && p.id !== ID_PROFESIONAL_CON_ERROR)
        .filter(
          (p) =>
            !q ||
            p.nombreCompleto
              .toLowerCase()
              .split(" ")
              .some((w) => w.startsWith(q)) ||
            p.nombreCompleto.toLowerCase().startsWith(q) ||
            p.matricula.toLowerCase().startsWith(q),
        )
        .filter((p) => !matricula || p.matricula.toLowerCase() === matricula)
        .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, "es"))
        .map(({ nombreCompleto, matricula: m }) => ({ nombreCompleto, matricula: m }));
      return paginar(res, filas, url, { "Cache-Control": "public, max-age=60" });
    }
    if (recurso === "contenidos" && !recursoId) {
      const tipo = url.searchParams.get("tipo");
      const otras = url.searchParams.get("abiertoOtrasProvincias");
      const vigentes = url.searchParams.get("vigentes") !== "false";
      const ahora = Date.now();
      const filas = estado.contenidos
        .filter(visiblePublico)
        .filter((c) => !tipo || c.tipo === tipo)
        .filter((c) => otras === null || c.abiertoOtrasProvincias === (otras === "true"))
        .filter((c) => !vigentes || !c.fin || Date.parse(c.fin) >= ahora)
        .sort(
          (a, b) =>
            (a.inicio ?? "").localeCompare(b.inicio ?? "") ||
            a.titulo.localeCompare(b.titulo, "es"),
        )
        .map(contenidoPublicoDe);
      return paginar(res, filas, url, { "Cache-Control": "public, max-age=300" });
    }
    if (recurso === "contenidos") {
      const c = estado.contenidos.find((x) => x.id === recursoId && visiblePublico(x));
      return c ? enviar(res, 200, contenidoPublicoDe(c)) : problema(res, 404, "NO_ENCONTRADO");
    }
    if (recurso === "profesionales" && recursoId) {
      const p = estado.profesionales.find(
        (x) => x.id === recursoId && x.estadoHabilitacion === "habilitado",
      );
      if (!p) return problema(res, 404, "NO_ENCONTRADO");
      return enviar(res, 200, {
        id: p.id,
        nombreCompleto: p.nombreCompleto,
        fotoUrl: p.fotoUrl,
        matricula: p.matricula,
        estadoHabilitacion: p.estadoHabilitacion,
        formacion: formacionPublica(p.id),
      });
    }
  }

  // Ingreso real: identificador + contraseña (contrato de feat/login-dni-usuarios-iniciales).
  // El identificador de cada usuario ficticio es su clave dev. La contraseña «prueba123!» entra
  // directo; «inicial123!» entra pero con la marca de primer ingreso sin resolver. El 401 es
  // uniforme como en el backend: no distingue usuario desconocido de contraseña errada.
  if (ruta === "/v1/auth/ingreso" && metodo === "POST") {
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    const identificador =
      typeof cuerpo?.identificador === "string" ? cuerpo.identificador.trim().toLowerCase() : "";
    const clave = Object.keys(USUARIOS).find((k) => k === identificador);
    const contrasena = cuerpo?.contrasena;
    if (!clave || (contrasena !== "prueba123!" && contrasena !== "inicial123!")) {
      return problema(res, 401, "NO_AUTENTICADO");
    }
    return enviar(res, 200, {
      accessToken: `simulado.${clave}`,
      expiraEn: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      debeOfrecerCambio: contrasena === "inicial123!",
    });
  }

  // Envío público de la solicitud de matriculación: sin sesión, con Idempotency-Key.
  // Es una llamada directa del navegador como la verificación: preflight y CORS.
  if (ruta === `/v1/publico/${TENANT.slug}/solicitudes-matriculacion` && metodo === "OPTIONS") {
    return enviar(res, 204, undefined, cors(req));
  }
  if (ruta === `/v1/publico/${TENANT.slug}/solicitudes-matriculacion` && metodo === "POST") {
    const corsPublico = cors(req);
    const clave = req.headers["idempotency-key"];
    if (!clave || typeof clave !== "string" || clave.length < 8 || clave.length > 200) {
      return problema(res, 400, "SOLICITUD_INVALIDA", {}, corsPublico);
    }
    const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
    const nombre = typeof cuerpo.nombreCompleto === "string" ? cuerpo.nombreCompleto.trim() : "";
    const email = typeof cuerpo.email === "string" ? cuerpo.email.trim() : "";
    const telefono = typeof cuerpo.telefono === "string" ? cuerpo.telefono.trim() : "";
    const documentos = Array.isArray(cuerpo.documentos) ? cuerpo.documentos : [];
    const documentosValidos =
      documentos.length >= 1 &&
      documentos.every(
        (d) =>
          d &&
          typeof d === "object" &&
          typeof d.tipo === "string" &&
          d.tipo.trim().length >= 2 &&
          d.tipo.length <= 100 &&
          (d.detalle == null || (typeof d.detalle === "string" && d.detalle.length <= 500)),
      );
    if (
      nombre.length < 2 ||
      nombre.length > 200 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      email.length > 320 ||
      !/^\+?[0-9 ().-]{6,40}$/.test(telefono) ||
      !documentosValidos
    ) {
      return problema(res, 400, "SOLICITUD_INVALIDA", {}, corsPublico);
    }
    // Idempotencia por clave: misma clave devuelve la misma solicitud con 200.
    const repetida = estado.solicitudesMatriculacion.find((x) => x.claveIdempotencia === clave);
    if (repetida) {
      const { claveIdempotencia, ...salida } = repetida;
      return enviar(res, 200, salida, corsPublico);
    }
    estado.contadorSolicitudes += 1;
    const nueva = {
      id: `a0000000-0000-4000-9000-${String(estado.contadorSolicitudes).padStart(12, "0")}`,
      nombreCompleto: nombre,
      email,
      telefono,
      documentos: documentos.map((d) => ({
        tipo: d.tipo.trim(),
        detalle: d.detalle ?? null,
      })),
      estado: "nueva",
      motivoResolucion: null,
      profesionalId: null,
      claveIdempotencia: clave,
      creadoEn: new Date().toISOString(),
      resueltaEn: null,
    };
    estado.solicitudesMatriculacion.push(nueva);
    const { claveIdempotencia, ...salida } = nueva;
    return enviar(res, 201, salida, {
      ...corsPublico,
      Location: `/v1/solicitudes-matriculacion/${nueva.id}`,
    });
  }

  if (ruta === "/v1/auth/dev/sesion" && metodo === "POST") {
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    if (!cuerpo || !USUARIOS[cuerpo.usuario]) return problema(res, 400, "SOLICITUD_INVALIDA");
    return enviar(res, 200, {
      accessToken: `simulado.${cuerpo.usuario}`,
      expiraEn: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    });
  }

  const sesion = sesionDe(req);
  if (!sesion) return problema(res, 401, "NO_AUTENTICADO");
  if (ruta === "/v1/auth/me" && metodo === "GET") {
    if (sesion.sinAcceso) return problema(res, 403, "SIN_ACCESO");
    return enviar(res, 200, sesion);
  }

  if (ruta === "/v1/auth/cambiar-contrasena" && metodo === "POST") {
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    const actual = cuerpo?.contrasenaActual;
    const nueva = cuerpo?.contrasenaNueva;
    if (typeof actual !== "string" || typeof nueva !== "string") {
      return problema(res, 400, "SOLICITUD_INVALIDA");
    }
    if (actual !== "prueba123!" && actual !== "inicial123!")
      return problema(res, 401, "NO_AUTENTICADO");
    const valida =
      nueva.length >= 8 &&
      /[a-zA-Z]/.test(nueva) &&
      /[0-9]/.test(nueva) &&
      /[!@#$%&*?_-]/.test(nueva) &&
      nueva !== actual;
    if (!valida) return problema(res, 422, "REGLA_DE_NEGOCIO");
    return enviar(res, 204, undefined);
  }

  if (ruta === "/v1/auth/mantener-contrasena-inicial" && metodo === "POST") {
    return enviar(res, 204, undefined);
  }

  if (ruta === "/v1/estadisticas" && metodo === "GET") {
    if (!permitido(sesion, ROLES_TABLERO)) return problema(res, 403, "SIN_PERMISO");
    const anio = Number(url.searchParams.get("anio")) || new Date().getFullYear();
    return enviar(res, 200, estadisticasDe(sesion, anio));
  }

  if (ruta === "/v1/profesionales/yo" || ruta === "/v1/profesionales/yo/credencial") {
    if (!sesion.roles.includes("profesional")) return problema(res, 403, "SIN_PERMISO");
    const p = estado.profesionales.find((x) => x.id === sesion.profesionalId);
    if (!p) return problema(res, 403, "PROFESIONAL_NO_VINCULADO");
    if (ruta.endsWith("/credencial")) {
      const c = credencialDetalle(p);
      return c ? enviar(res, 200, c) : problema(res, 404, "NO_ENCONTRADO");
    }
    return enviar(res, 200, {
      ...resumen(p),
      fotoUrl: p.fotoUrl,
      fechaAltaMatricula: p.fechaAltaMatricula,
      datosPersonales: p.datosPersonales,
      formacion: formacionPlanaDe(p.id),
      documentacionFaltante: faltantesDe(p.id).map(({ codigo, nombre, situacion }) => ({
        codigo,
        nombre,
        situacion,
      })),
    });
  }

  if (ruta === "/v1/profesionales" && metodo === "GET") {
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    if (q === Q_CON_ERROR) return problema(res, 500, "ERROR_INTERNO");
    if (q && (q.length < 2 || q.length > 50)) return problema(res, 400, "SOLICITUD_INVALIDA");
    const estadoH = url.searchParams.get("estadoHabilitacion");
    const filas = estado.profesionales
      .filter((p) => p.id !== ID_PROFESIONAL_CON_ERROR)
      .filter(
        (p) =>
          !q ||
          p.nombreCompleto.toLowerCase().startsWith(q) ||
          p.matricula.toLowerCase().startsWith(q) ||
          p.nombreCompleto
            .toLowerCase()
            .split(" ")
            .some((w) => w.startsWith(q)),
      )
      .filter((p) => !estadoH || p.estadoHabilitacion === estadoH)
      .sort(
        (a, b) =>
          a.nombreCompleto.localeCompare(b.nombreCompleto, "es") || a.id.localeCompare(b.id),
      )
      .map(resumen);
    return paginar(res, filas, url);
  }

  if (ruta === "/v1/profesionales" && metodo === "POST") {
    if (!permitido(sesion, ROLES_GESTION)) return problema(res, 403, "SIN_PERMISO");
    const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
    if (!cuerpo.nombreCompleto || !cuerpo.matricula)
      return problema(res, 400, "SOLICITUD_INVALIDA");
    if (
      estado.profesionales.some(
        (p) => p.matricula.toLowerCase() === String(cuerpo.matricula).toLowerCase(),
      )
    ) {
      return problema(res, 409, "MATRICULA_DUPLICADA");
    }
    const ahora = new Date().toISOString();
    const p = {
      id: `30000000-0000-4000-9000-${String(estado.profesionales.length + 1).padStart(12, "0")}`,
      nombreCompleto: cuerpo.nombreCompleto,
      matricula: cuerpo.matricula,
      estadoHabilitacion: cuerpo.estadoHabilitacion ?? "pendiente",
      datos: cuerpo.datos ?? {},
      userId: null,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };
    estado.profesionales.push(p);
    registrarActividad("legajo.crear", p.id);
    return enviar(res, 201, detalle(p, sesion), { Location: `/v1/profesionales/${p.id}` });
  }

  const mFormacion = /^\/v1\/profesionales\/([^/]+)\/formacion$/.exec(ruta);
  if (mFormacion && metodo === "GET") {
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    if (!estado.profesionales.some((p) => p.id === mFormacion[1]))
      return problema(res, 404, "NO_ENCONTRADO");
    return enviar(res, 200, formacionPlanaDe(mFormacion[1]));
  }

  const mUsuario =
    /^\/v1\/usuarios(?:\/([^/]+)(?:\/(validar|rechazar|roles)(?:\/([a-z_]+))?)?)?$/.exec(ruta);
  if (mUsuario) {
    const [, usuarioId, accion, rolRuta] = mUsuario;
    const ROLES_ASIGNABLES = ["presidencia", "secretaria", "tesoreria", "profesional"];
    const puedeValidar = permitido(sesion, ["secretaria", "administrador_institucion"]);
    const puedeAsignar = permitido(sesion, ["administrador_institucion"]);
    if (!usuarioId && metodo === "GET") {
      if (!puedeValidar) return problema(res, 403, "SIN_PERMISO");
      // El contrato real filtra con `estadoValidacion` (el frontend lo mapea desde
      // `estadoRegistro`); se aceptan los dos nombres para no romper llamadas viejas.
      const e = url.searchParams.get("estadoValidacion") ?? url.searchParams.get("estadoRegistro");
      return paginar(
        res,
        estado.usuarios.filter((u) => !e || u.estadoRegistro === e),
        url,
      );
    }
    const u = estado.usuarios.find((x) => x.id === usuarioId);
    if (accion === "validar" || accion === "rechazar") {
      if (!puedeValidar) return problema(res, 403, "SIN_PERMISO");
      if (!u) return problema(res, 404, "NO_ENCONTRADO");
      if (u.estadoRegistro !== "pendiente") return problema(res, 409, "REGISTRO_YA_RESUELTO");
      u.estadoRegistro = accion === "validar" ? "validado" : "rechazado";
      return enviar(res, 200, u);
    }
    if (accion === "roles") {
      if (!puedeAsignar) return problema(res, 403, "SIN_PERMISO");
      if (!u) return problema(res, 404, "NO_ENCONTRADO");
      // No escalamiento: nadie se asigna roles a sí mismo ni da roles fuera de la lista.
      if (u.id === sesion.userId) return problema(res, 403, "SIN_PERMISO");
      if (metodo === "POST") {
        const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
        if (!ROLES_ASIGNABLES.includes(cuerpo.rol)) return problema(res, 400, "SOLICITUD_INVALIDA");
        if (u.estadoRegistro !== "validado") return problema(res, 409, "REGISTRO_NO_VALIDADO");
        if (!u.roles.includes(cuerpo.rol)) u.roles.push(cuerpo.rol);
        return enviar(res, 200, u);
      }
      if (metodo === "DELETE" && rolRuta) {
        u.roles = u.roles.filter((r) => r !== rolRuta);
        return enviar(res, 204);
      }
    }
  }

  const mContenido = /^\/v1\/contenidos(?:\/([^/]+))?(\/restaurar)?$/.exec(ruta);
  if (mContenido) {
    const [, contenidoId, restaurar] = mContenido;
    if (!permitido(sesion, ROLES_GESTION)) return problema(res, 403, "SIN_PERMISO");
    if (!contenidoId && metodo === "GET") {
      const tipo = url.searchParams.get("tipo");
      const publicado = url.searchParams.get("publicado");
      const incluir = url.searchParams.get("incluirEliminados") === "true";
      const filas = estado.contenidos
        .filter((c) => incluir || !c.eliminadoEn)
        .filter((c) => !tipo || c.tipo === tipo)
        .filter((c) => publicado === null || c.publicado === (publicado === "true"))
        .sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn));
      return paginar(res, filas, url);
    }
    const validar = (c) => {
      if (
        c.titulo !== undefined &&
        (typeof c.titulo !== "string" || c.titulo.trim().length < 2 || c.titulo.length > 200)
      )
        return false;
      if (c.cuerpo && (c.cuerpo.length > 20000 || HTML_PELIGROSO.test(c.cuerpo))) return false;
      if (c.inicio && c.fin && Date.parse(c.inicio) > Date.parse(c.fin)) return false;
      return true;
    };
    if (!contenidoId && metodo === "POST") {
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      if (
        !["autoridad", "legislacion", "curso", "evento"].includes(cuerpo.tipo) ||
        !cuerpo.titulo ||
        !validar(cuerpo)
      ) {
        return problema(res, 400, "SOLICITUD_INVALIDA");
      }
      if (cuerpo.abiertoOtrasProvincias && !["curso", "evento"].includes(cuerpo.tipo))
        return problema(res, 400, "SOLICITUD_INVALIDA");
      estado.contadorContenidos += 1;
      const ahoraIso = new Date().toISOString();
      const c = {
        id: `80000000-0000-4000-9000-${String(estado.contadorContenidos).padStart(12, "0")}`,
        tipo: cuerpo.tipo,
        titulo: cuerpo.titulo,
        cuerpo: cuerpo.cuerpo ?? null,
        inicio: cuerpo.inicio ?? null,
        fin: cuerpo.fin ?? null,
        abiertoOtrasProvincias: Boolean(cuerpo.abiertoOtrasProvincias),
        publicado: Boolean(cuerpo.publicado),
        portada: null,
        creadoEn: ahoraIso,
        actualizadoEn: ahoraIso,
        eliminadoEn: null,
      };
      estado.contenidos.push(c);
      return enviar(res, 201, c, { Location: `/v1/contenidos/${c.id}` });
    }
    const c = estado.contenidos.find((x) => x.id === contenidoId);
    if (!c) return problema(res, 404, "NO_ENCONTRADO");
    if (restaurar && metodo === "POST") {
      if (!c.eliminadoEn) return problema(res, 409, "NO_ELIMINADO");
      c.eliminadoEn = null;
      return enviar(res, 200, c);
    }
    if (c.eliminadoEn) return problema(res, 404, "NO_ENCONTRADO");
    if (metodo === "GET") return enviar(res, 200, c);
    if (metodo === "PATCH") {
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      if (!validar({ ...c, ...cuerpo })) return problema(res, 400, "SOLICITUD_INVALIDA");
      Object.assign(c, cuerpo, { actualizadoEn: new Date().toISOString() });
      return enviar(res, 200, c);
    }
    if (metodo === "DELETE") {
      c.eliminadoEn = new Date().toISOString();
      return enviar(res, 204);
    }
  }

  // === Reunión 2026-12-13: documentación propia, revisión, validación, panel y CSV ===

  // Documentos propios del profesional (`documento.presentar`, alcance propio).
  const mMisDocs = /^\/v1\/profesionales\/yo\/documentos(?:\/([^/]+))?$/.exec(ruta);
  if (mMisDocs) {
    if (!sesion.roles.includes("profesional")) return problema(res, 403, "SIN_PERMISO");
    if (!sesion.profesionalId) return problema(res, 403, "PROFESIONAL_NO_VINCULADO");
    const propiosId = sesion.profesionalId;
    if (!mMisDocs[1] && metodo === "GET") {
      const filas = estado.documentos
        .filter((d) => d.profesionalId === propiosId)
        .sort((a, b) => (b.presentadoEn ?? "").localeCompare(a.presentadoEn ?? ""));
      return enviar(res, 200, { datos: filas, siguienteCursor: null });
    }
    if (!mMisDocs[1] && metodo === "POST") {
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      const tipo = TIPOS_DOCUMENTO.find((t) => t.id === cuerpo.tipoDocumentoId);
      if (!tipo) return problema(res, 400, "SOLICITUD_INVALIDA");
      const anio = cuerpo.anio ?? 0;
      const activos = estado.documentos.filter(
        (d) =>
          d.profesionalId === propiosId &&
          d.tipoDocumento.id === tipo.id &&
          (d.anio ?? 0) === anio &&
          ["presentado", "aprobado", "observado"].includes(d.estado),
      );
      if (activos.length > 0) return problema(res, 409, "DOCUMENTO_DUPLICADO");
      if (cuerpo.archivoId) {
        const arch = estado.archivos.find((a) => a.id === cuerpo.archivoId);
        if (!arch || arch.contexto !== "documentos/legajo" || arch.entidadId !== propiosId) {
          return problema(res, 422, "REFERENCIA_INVALIDA");
        }
      }
      estado.contadorDocumentos += 1;
      const doc = {
        id: `50000000-0000-4000-9000-${String(estado.contadorDocumentos).padStart(12, "0")}`,
        profesionalId: propiosId,
        tipoDocumento: { id: tipo.id, codigo: tipo.codigo, nombre: tipo.nombre },
        estado: "presentado",
        anio: cuerpo.anio ?? null,
        presentadoEn: new Date().toISOString(),
        archivoId: cuerpo.archivoId ?? null,
        motivoRevision: null,
        revisadoEn: null,
      };
      estado.documentos.push(doc);
      registrarActividad("documento.presentar", propiosId);
      return enviar(res, 201, doc, { Location: `/v1/profesionales/yo/documentos/${doc.id}` });
    }
    if (mMisDocs[1] && metodo === "PATCH") {
      const doc = estado.documentos.find(
        (d) => d.id === mMisDocs[1] && d.profesionalId === propiosId,
      );
      if (!doc) return problema(res, 404, "NO_ENCONTRADO");
      if (!["presentado", "observado"].includes(doc.estado)) {
        return problema(res, 409, "TRANSICION_INVALIDA");
      }
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      if (!cuerpo.archivoId || cuerpo.archivoId === doc.archivoId) {
        return problema(res, 400, "SOLICITUD_INVALIDA");
      }
      const arch = estado.archivos.find((a) => a.id === cuerpo.archivoId);
      if (!arch || arch.contexto !== "documentos/legajo" || arch.entidadId !== propiosId) {
        return problema(res, 422, "REFERENCIA_INVALIDA");
      }
      doc.archivoId = cuerpo.archivoId;
      doc.estado = "presentado";
      doc.motivoRevision = null;
      doc.revisadoEn = null;
      doc.presentadoEn = new Date().toISOString();
      registrarActividad("documento.presentar", propiosId);
      return enviar(res, 200, doc);
    }
  }

  // Revisión de documentación (`documento.revisar`: presidencia y secretaría).
  const mRevision = /^\/v1\/documentos\/([^/]+)\/(aprobar|observar|rechazar)$/.exec(ruta);
  if (mRevision && metodo === "POST") {
    if (!permitido(sesion, ROLES_REVISION)) return problema(res, 403, "SIN_PERMISO");
    const [, documentoId, accion] = mRevision;
    const doc = estado.documentos.find((d) => d.id === documentoId);
    if (!doc) return problema(res, 404, "NO_ENCONTRADO");
    if (!["presentado", "aprobado"].includes(doc.estado)) {
      return problema(res, 409, "TRANSICION_INVALIDA");
    }
    const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
    if (accion !== "aprobar") {
      const motivo = typeof cuerpo.motivo === "string" ? cuerpo.motivo.trim() : "";
      if (motivo.length < 2 || motivo.length > 500) return problema(res, 400, "SOLICITUD_INVALIDA");
      doc.motivoRevision = motivo;
    } else {
      doc.motivoRevision = null;
    }
    const anterior = doc.estado;
    doc.estado =
      accion === "aprobar" ? "aprobado" : accion === "observar" ? "observado" : "rechazado";
    doc.revisadoEn = new Date().toISOString();
    // RN-1.20: si el respaldo deja de estar aprobado, los ítems validados contra él
    // vuelven a pendiente en la misma transacción.
    if (anterior === "aprobado" && doc.estado !== "aprobado") {
      for (const items of estado.formacion.values()) {
        for (const item of items) {
          if (item.documentoId === doc.id && item.estadoValidacion === "validada") {
            item.estadoValidacion = "pendiente";
            item.validadaEn = null;
          }
        }
      }
    }
    registrarActividad(
      `documento.${accion === "observar" ? "observar" : accion === "rechazar" ? "rechazar" : "aprobar"}`,
      doc.profesionalId,
    );
    return enviar(res, 200, doc);
  }

  // Validación de formación (`formacion.validar`: presidencia y secretaría).
  const mValidacion =
    /^\/v1\/profesionales\/([^/]+)\/formacion\/([^/]+)\/(validar|revocar-validacion)$/.exec(ruta);
  if (mValidacion && metodo === "POST") {
    if (!permitido(sesion, ROLES_REVISION)) return problema(res, 403, "SIN_PERMISO");
    const [, profesionalId, formacionId, accion] = mValidacion;
    const items = estado.formacion.get(profesionalId);
    const item = items?.find((x) => x.id === formacionId);
    if (!item) return problema(res, 404, "NO_ENCONTRADO");
    if (accion === "validar") {
      // Idempotente: repetir sobre validada devuelve 200 sin cambios.
      if (item.estadoValidacion !== "validada") {
        const respaldo = item.documentoId
          ? estado.documentos.find((d) => d.id === item.documentoId)
          : null;
        if (
          !respaldo ||
          respaldo.profesionalId !== profesionalId ||
          respaldo.estado !== "aprobado"
        ) {
          return problema(res, 422, "RESPALDO_NO_APROBADO");
        }
        item.estadoValidacion = "validada";
        item.validadaEn = new Date().toISOString();
        registrarActividad("formacion.validar", profesionalId);
      }
      const { profesionalId: _p, ...salida } = item;
      return enviar(res, 200, salida);
    }
    // revocar-validacion: motivo requerido, idempotente sobre pendiente.
    const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
    const motivo = typeof cuerpo.motivo === "string" ? cuerpo.motivo.trim() : "";
    if (motivo.length < 2 || motivo.length > 500) return problema(res, 400, "SOLICITUD_INVALIDA");
    item.estadoValidacion = "pendiente";
    item.validadaEn = null;
    const { profesionalId: _p, ...salida } = item;
    return enviar(res, 200, salida);
  }

  // Panel de inicio (`panel.leer`: presidencia y secretaría; «A definir» = denegado).
  if (ruta === "/v1/panel/resumen" && metodo === "GET") {
    if (!permitido(sesion, ROLES_PANEL)) return problema(res, 403, "SIN_PERMISO");
    const profesionales = estado.profesionales;
    const incompletos = profesionales.filter((p) => faltantesDe(p.id).length > 0).length;
    const actividadReciente = estado.actividad.slice(0, 10).map((evento) => {
      const p = profesionales.find((x) => x.id === evento.profesionalId);
      return {
        tipo: evento.tipo,
        ocurridoEn: evento.ocurridoEn,
        profesional: p
          ? { id: p.id, nombreCompleto: p.nombreCompleto, matricula: p.matricula }
          : null,
      };
    });
    return enviar(res, 200, {
      generadoEn: new Date().toISOString(),
      matriculados: {
        registrados: profesionales.length,
        habilitados: profesionales.filter((p) => p.estadoHabilitacion === "habilitado").length,
        noHabilitados: profesionales.filter((p) => p.estadoHabilitacion === "no_habilitado").length,
        pendientes: profesionales.filter((p) => p.estadoHabilitacion === "pendiente").length,
      },
      documentacion: {
        incompletos,
        presentacionesEnRevision: estado.documentos.filter((d) => d.estado === "presentado").length,
      },
      actividadReciente,
    });
  }

  if (ruta === "/v1/panel/documentacion-faltante" && metodo === "GET") {
    if (!permitido(sesion, ROLES_PANEL)) return problema(res, 403, "SIN_PERMISO");
    const estadoH = url.searchParams.get("estadoHabilitacion");
    const filas = estado.profesionales
      .filter(
        (p) => p.id !== ID_PROFESIONAL_CON_ERROR && (!estadoH || p.estadoHabilitacion === estadoH),
      )
      .map((p) => {
        const pendientes = faltantesDe(p.id);
        const contar = (sit) => pendientes.filter((t) => t.situacion === sit).length;
        return {
          profesional: {
            id: p.id,
            nombreCompleto: p.nombreCompleto,
            matricula: p.matricula,
            estadoHabilitacion: p.estadoHabilitacion,
          },
          sinPresentar: contar("sin_presentar"),
          enRevision: contar("en_revision"),
          observados: contar("observado"),
          rechazados: contar("rechazado"),
          tiposPendientes: pendientes.map((t) => ({
            id: t.id,
            codigo: t.codigo,
            nombre: t.nombre,
            situacion: t.situacion,
          })),
          total: pendientes.length,
        };
      })
      .filter((f) => f.total > 0)
      .sort(
        (a, b) =>
          b.total - a.total ||
          a.profesional.nombreCompleto.localeCompare(b.profesional.nombreCompleto, "es") ||
          a.profesional.id.localeCompare(b.profesional.id),
      )
      .map(({ total, ...resto }) => resto);
    return paginar(res, filas, url);
  }

  // Exportación CSV auditada (`profesional.exportar`, mismo valor de matriz que panel.leer).
  if (ruta === "/v1/profesionales/exportacion" && metodo === "GET") {
    if (!permitido(sesion, ROLES_PANEL)) return problema(res, 403, "SIN_PERMISO");
    const formato = url.searchParams.get("formato") ?? "csv";
    if (formato !== "csv") return problema(res, 400, "SOLICITUD_INVALIDA");
    const estadoH = url.searchParams.get("estadoHabilitacion");
    const verPersonales = permitido(sesion, ROLES_GESTION);
    const filas = estado.profesionales
      .filter(
        (p) => p.id !== ID_PROFESIONAL_CON_ERROR && (!estadoH || p.estadoHabilitacion === estadoH),
      )
      .sort(
        (a, b) =>
          (a.apellido ?? "").localeCompare(b.apellido ?? "", "es") ||
          (a.nombre ?? "").localeCompare(b.nombre ?? "", "es") ||
          a.matricula.localeCompare(b.matricula),
      );
    const celda = (valor) => {
      let texto = valor == null ? "" : String(valor);
      if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
      if (/[;"\n\r]/.test(texto)) texto = `"${texto.replace(/"/g, '""')}"`;
      return texto;
    };
    const estadoTexto = {
      habilitado: "habilitado",
      no_habilitado: "no habilitado",
      pendiente: "pendiente",
    };
    const fechaTexto = (iso) => {
      if (!iso) return "";
      const [aaaa, mm, dd] = iso.slice(0, 10).split("-");
      return `${dd}/${mm}/${aaaa}`;
    };
    const encabezado = [
      "Matrícula",
      "Nombre completo",
      "Apellido",
      "Nombre",
      "Estado de habilitación",
      "Fecha de alta de matrícula",
      "Documentación completa",
      "Obligatorios sin aprobar",
      "Credencial vigente",
      ...(verPersonales ? ["DNI", "Fecha de nacimiento", "Teléfono", "Email", "Domicilio"] : []),
    ];
    const lineas = filas.map((p) => {
      const faltantes = faltantesDe(p.id).length;
      const base = [
        p.matricula,
        p.nombreCompleto,
        p.apellido ?? "",
        p.nombre ?? "",
        estadoTexto[p.estadoHabilitacion] ?? p.estadoHabilitacion,
        fechaTexto(p.fechaAltaMatricula),
        faltantes === 0 ? "si" : "no",
        String(faltantes),
        estado.credenciales.has(p.id) ? "si" : "no",
      ];
      if (verPersonales) {
        const dp = p.datosPersonales ?? {};
        base.push(
          dp.dni ?? "",
          fechaTexto(dp.fechaNacimiento),
          dp.telefono ?? "",
          dp.email ?? "",
          dp.domicilio ?? "",
        );
      }
      return base.map(celda).join(";");
    });
    const csv = `\uFEFF${encabezado.map(celda).join(";")}\r\n${lineas.join("\r\n")}\r\n`;
    registrarActividad("profesional.exportar", null);
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="legajos-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}.csv"`,
      "Cache-Control": "no-store",
    });
    return res.end(csv);
  }

  // === Solicitudes de matriculación de recién egresados (etapa 3, reunión 2026-12-13) ===

  const mSolicitudes = /^\/v1\/solicitudes-matriculacion(?:\/([^/]+)(\/resolver)?)?$/.exec(ruta);
  if (mSolicitudes) {
    const [, solicitudId, resolver] = mSolicitudes;
    const ROLES_SOLICITUD = ["presidencia", "secretaria"];
    if (!solicitudId && metodo === "GET") {
      if (!permitido(sesion, ROLES_SOLICITUD)) return problema(res, 403, "SIN_PERMISO");
      const estadoF = url.searchParams.get("estado");
      const filas = estado.solicitudesMatriculacion
        .filter((x) => !estadoF || x.estado === estadoF)
        .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
        .map((fila) => {
          const copia = { ...fila };
          delete copia.claveIdempotencia;
          return copia;
        });
      return paginar(res, filas, url);
    }
    const solicitud = estado.solicitudesMatriculacion.find((x) => x.id === solicitudId);
    if (!solicitud) return problema(res, 404, "NO_ENCONTRADO");
    if (!resolver && metodo === "GET") {
      if (!permitido(sesion, ROLES_SOLICITUD)) return problema(res, 403, "SIN_PERMISO");
      const { claveIdempotencia, ...salida } = solicitud;
      return enviar(res, 200, salida);
    }
    if (resolver && metodo === "POST") {
      if (!permitido(sesion, ROLES_SOLICITUD)) return problema(res, 403, "SIN_PERMISO");
      if (["aprobada", "rechazada"].includes(solicitud.estado)) {
        return problema(res, 409, "SOLICITUD_YA_RESUELTA");
      }
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      const motivo = typeof cuerpo.motivo === "string" ? cuerpo.motivo.trim() : "";
      if (cuerpo.resolucion === "aprobada") {
        const matricula = typeof cuerpo.matricula === "string" ? cuerpo.matricula.trim() : "";
        if (!matricula) return problema(res, 400, "SOLICITUD_INVALIDA");
        if (
          estado.profesionales.some((p) => p.matricula.toLowerCase() === matricula.toLowerCase())
        ) {
          return problema(res, 409, "MATRICULA_DUPLICADA");
        }
        // En la misma transacción nace el legajo pendiente (RN-3.16).
        const ahoraIso = new Date().toISOString();
        const profesionalNuevo = {
          id: `30000000-0000-4000-9000-${String(700 + estado.contadorSolicitudes).padStart(12, "0")}`,
          nombreCompleto: solicitud.nombreCompleto,
          matricula,
          estadoHabilitacion: "pendiente",
          datos: {},
          datosPersonales: {
            dni: null,
            fechaNacimiento: null,
            telefono: solicitud.telefono,
            email: solicitud.email,
            domicilio: null,
          },
          userId: null,
          creadoEn: ahoraIso,
          actualizadoEn: ahoraIso,
        };
        estado.profesionales.push(profesionalNuevo);
        solicitud.estado = "aprobada";
        solicitud.motivoResolucion = motivo || null;
        solicitud.profesionalId = profesionalNuevo.id;
        solicitud.resueltaEn = ahoraIso;
        registrarActividad("legajo.crear", profesionalNuevo.id);
        const salida = { ...solicitud };
        delete salida.claveIdempotencia;
        return enviar(res, 200, salida);
      }
      if (cuerpo.resolucion === "observada" || cuerpo.resolucion === "rechazada") {
        if (motivo.length < 2) return problema(res, 400, "SOLICITUD_INVALIDA");
        solicitud.estado = cuerpo.resolucion;
        solicitud.motivoResolucion = motivo;
        solicitud.resueltaEn = new Date().toISOString();
        const salida = { ...solicitud };
        delete salida.claveIdempotencia;
        return enviar(res, 200, salida);
      }
      return problema(res, 400, "SOLICITUD_INVALIDA");
    }
  }

  // === Quejas y sugerencias para directivos (anexo de la etapa 3) ===

  const autorDe = (profesionalId) => {
    const p = estado.profesionales.find((x) => x.id === profesionalId);
    return p ? { nombreCompleto: p.nombreCompleto, matricula: p.matricula } : null;
  };
  const sugerenciaDto = (x) => ({
    id: x.id,
    tipo: x.tipo,
    texto: x.texto,
    estado: x.estado,
    autor: autorDe(x.autorProfesionalId),
    respuesta: x.respuesta,
    creadoEn: x.creadoEn,
    respondidaEn: x.respondidaEn,
  });

  const mSugerencias = /^\/v1\/sugerencias(?:\/([^/]+))?$/.exec(ruta);
  if (mSugerencias) {
    const [, sugerenciaId] = mSugerencias;
    if (!sugerenciaId && metodo === "POST") {
      // El envío es solo del profesional matriculado con legajo vinculado.
      if (!sesion.roles.includes("profesional")) return problema(res, 403, "SIN_PERMISO");
      if (!sesion.profesionalId) return problema(res, 403, "PROFESIONAL_NO_VINCULADO");
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      const texto = typeof cuerpo.texto === "string" ? cuerpo.texto.trim() : "";
      if (
        !["queja", "sugerencia"].includes(cuerpo.tipo) ||
        texto.length < 10 ||
        texto.length > 5000
      ) {
        return problema(res, 400, "SOLICITUD_INVALIDA");
      }
      estado.contadorSugerencias += 1;
      const nueva = {
        id: `b0000000-0000-4000-9000-${String(estado.contadorSugerencias).padStart(12, "0")}`,
        tipo: cuerpo.tipo,
        texto,
        estado: "nueva",
        autorProfesionalId: sesion.profesionalId,
        respuesta: null,
        creadoEn: new Date().toISOString(),
        respondidaEn: null,
      };
      estado.sugerencias.push(nueva);
      return enviar(res, 201, sugerenciaDto(nueva), { Location: `/v1/sugerencias/${nueva.id}` });
    }
    // Lectura y gestión: solo presidencia mientras PA-3.15 esté abierta.
    if (!permitido(sesion, ["presidencia"])) return problema(res, 403, "SIN_PERMISO");
    if (!sugerenciaId && metodo === "GET") {
      const estadoF = url.searchParams.get("estado");
      const filas = estado.sugerencias
        .filter((x) => !estadoF || x.estado === estadoF)
        .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
        .map(sugerenciaDto);
      return paginar(res, filas, url);
    }
    const x = estado.sugerencias.find((y) => y.id === sugerenciaId);
    if (!x) return problema(res, 404, "NO_ENCONTRADO");
    if (metodo === "GET") return enviar(res, 200, sugerenciaDto(x));
    if (metodo === "PATCH") {
      const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
      const TRANSICIONES = {
        nueva: ["en_revision", "cerrada"],
        en_revision: ["respondida", "cerrada"],
        respondida: ["cerrada"],
        cerrada: [],
      };
      const destino = cuerpo.estado;
      if (!TRANSICIONES[x.estado]?.includes(destino)) return problema(res, 409, "ESTADO_INVALIDO");
      if (destino === "respondida") {
        const respuesta =
          typeof cuerpo.respuesta === "string" ? cuerpo.respuesta.trim() : x.respuesta;
        if (!respuesta || respuesta.length < 10 || respuesta.length > 5000) {
          return problema(res, 400, "SOLICITUD_INVALIDA");
        }
        x.respuesta = respuesta;
        x.respondidaEn = new Date().toISOString();
      } else if (
        x.estado !== "cerrada" &&
        typeof cuerpo.respuesta === "string" &&
        cuerpo.respuesta.trim().length >= 10
      ) {
        x.respuesta = cuerpo.respuesta.trim();
        x.respondidaEn = new Date().toISOString();
      }
      x.estado = destino;
      return enviar(res, 200, sugerenciaDto(x));
    }
  }

  const mProf = /^\/v1\/profesionales\/([^/]+)(\/credencial(\/revocar)?)?$/.exec(ruta);
  if (mProf) {
    const [, id, subruta, revocar] = mProf;
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    if (id === ID_PROFESIONAL_CON_ERROR) return problema(res, 500, "ERROR_INTERNO");
    const p = estado.profesionales.find((x) => x.id === id);
    if (!p) return problema(res, 404, "NO_ENCONTRADO");
    if (!subruta) {
      if (metodo === "GET") return enviar(res, 200, detalle(p, sesion));
      if (metodo === "PATCH") {
        if (!permitido(sesion, ROLES_GESTION)) return problema(res, 403, "SIN_PERMISO");
        const cuerpo = (await leerCuerpo(req).catch(() => undefined)) ?? {};
        if (
          cuerpo.matricula &&
          estado.profesionales.some(
            (x) =>
              x.id !== p.id && x.matricula.toLowerCase() === String(cuerpo.matricula).toLowerCase(),
          )
        ) {
          return problema(res, 409, "MATRICULA_DUPLICADA");
        }
        Object.assign(p, cuerpo, { actualizadoEn: new Date().toISOString() });
        return enviar(res, 200, detalle(p, sesion));
      }
    }
    if (!permitido(sesion, ROLES_GESTION)) return problema(res, 403, "SIN_PERMISO");
    if (revocar && metodo === "POST") {
      if (!estado.credenciales.delete(p.id)) return problema(res, 404, "NO_ENCONTRADO");
      registrarActividad("credencial.revocar", p.id);
      return enviar(res, 204);
    }
    if (metodo === "GET") {
      const c = credencialDetalle(p);
      return c ? enviar(res, 200, c) : problema(res, 404, "NO_ENCONTRADO");
    }
    if (metodo === "POST") {
      // RN-1.18: ningún obligatorio sin aprobar; el 409 lista los faltantes por catálogo.
      const faltantes = faltantesDe(p.id);
      if (faltantes.length > 0) {
        return problema(res, 409, "DOCUMENTACION_INCOMPLETA", {
          documentosFaltantes: faltantes
            .map(({ codigo, nombre }) => ({ codigo, nombre }))
            .sort((a, b) => a.codigo.localeCompare(b.codigo)),
        });
      }
      estado.credenciales.set(p.id, {
        id: `60000000-0000-4000-9000-${String(estado.contadorCredenciales).padStart(12, "0")}`,
        emitidaEn: new Date().toISOString(),
        token: nuevoToken(),
      });
      registrarActividad("credencial.emitir", p.id);
      return enviar(res, 201, credencialDetalle(p));
    }
  }

  // El catálogo de tipos no tiene datos personales y el profesional lo necesita para
  // presentar: la simulada lo sirve a cualquier autenticado (zona gris del contrato,
  // anotada en el cerebro hasta que el backend la cierre).
  if (ruta === "/v1/tipos-documento" && metodo === "GET") {
    return paginar(res, TIPOS_DOCUMENTO, url);
  }

  if (ruta === "/v1/documentos" && metodo === "GET") {
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    const f = Object.fromEntries(url.searchParams);
    const filas = estado.documentos.filter(
      (d) =>
        (!f.profesionalId || d.profesionalId === f.profesionalId) &&
        (!f.tipoDocumentoId || d.tipoDocumento.id === f.tipoDocumentoId) &&
        (!f.estado || d.estado === f.estado) &&
        (!f.anio || d.anio === Number(f.anio)),
    );
    return paginar(res, filas, url);
  }

  // Archivos: `archivos.leer` lo tienen todos los roles del panel y el profesional;
  // `archivos.subir` no lo tiene tesorería.
  const ROLES_ARCHIVOS_LEER = [...ROLES_LECTURA, "profesional", "administrador_institucion"];
  const ROLES_ARCHIVOS_SUBIR = [
    "presidencia",
    "secretaria",
    "profesional",
    "administrador_institucion",
  ];
  const mArchivo = /^\/v1\/archivos(?:\/([^/]+)(\/contenido)?)?$/.exec(ruta);
  if (mArchivo) {
    const [, archivoId, contenido] = mArchivo;
    if (!permitido(sesion, ROLES_ARCHIVOS_LEER)) return problema(res, 403, "SIN_PERMISO");
    if (!archivoId && metodo === "GET") {
      const f = Object.fromEntries(url.searchParams);
      const filas = estado.archivos
        .filter(
          (a) =>
            (!f.contexto || a.contexto === f.contexto) &&
            (!f.entidadTipo || a.entidadTipo === f.entidadTipo) &&
            (!f.entidadId || a.entidadId === f.entidadId),
        )
        .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
      const limite = Math.min(100, Math.max(1, Number(f.limite ?? 50) || 50));
      return enviar(res, 200, { datos: filas.slice(0, limite) });
    }
    if (!archivoId && metodo === "POST") {
      if (!permitido(sesion, ROLES_ARCHIVOS_SUBIR)) return problema(res, 403, "SIN_PERMISO");
      const campos = await leerFormulario(req).catch(() => ({}));
      const archivoSubido = campos.archivo;
      if (!campos.contexto || !archivoSubido?.nombreOriginal) {
        return problema(res, 400, "SOLICITUD_INVALIDA");
      }
      // Vinculación a un contenido: el contenido tiene que existir y no estar
      // eliminado, y el contexto tiene que coincidir con su tipo
      // (curso↔contenidos/curso, evento↔contenidos/evento; contenidos/general
      // aplica a cualquier tipo). La imagen más reciente de un contexto
      // contenidos/* queda como portada del curso o evento.
      let destinoPortada = null;
      if (campos.entidadTipo === "contenido" && campos.entidadId) {
        const destino = estado.contenidos.find((c) => c.id === campos.entidadId && !c.eliminadoEn);
        if (!destino) return problema(res, 404, "NO_ENCONTRADO");
        const contextoEsperado = `contenidos/${destino.tipo}`;
        if (campos.contexto !== contextoEsperado && campos.contexto !== "contenidos/general") {
          return problema(res, 400, "SOLICITUD_INVALIDA");
        }
        if (
          campos.contexto.startsWith("contenidos/") &&
          (archivoSubido.mimeType ?? "").startsWith("image/") &&
          ["curso", "evento"].includes(destino.tipo)
        ) {
          destinoPortada = destino;
        }
      }
      estado.contadorArchivos += 1;
      const id = `90000000-0000-4000-9000-${String(estado.contadorArchivos).padStart(12, "0")}`;
      const ahoraIso = new Date().toISOString();
      const a = {
        id,
        contexto: campos.contexto,
        entidadTipo: campos.entidadTipo || null,
        entidadId: campos.entidadId || null,
        nombreOriginal: archivoSubido.nombreOriginal,
        mimeType: archivoSubido.mimeType ?? "application/octet-stream",
        extension: archivoSubido.nombreOriginal.split(".").pop() ?? "",
        tamanoBytes: archivoSubido.datos.length,
        sha256: `sha256simulado${id.slice(-12)}`.padEnd(64, "0"),
        urlContenido: `/v1/archivos/${id}/contenido`,
        creadoEn: ahoraIso,
        actualizadoEn: ahoraIso,
      };
      estado.archivos.push(a);
      if (destinoPortada) {
        destinoPortada.portada = { archivoId: id, urlContenido: `/v1/archivos/${id}/contenido` };
        destinoPortada.actualizadoEn = ahoraIso;
      }
      return enviar(res, 201, a, { Location: `/v1/archivos/${a.id}` });
    }
    const a = estado.archivos.find((x) => x.id === archivoId);
    if (!a) return problema(res, 404, "NO_ENCONTRADO");
    if (contenido && metodo === "GET") {
      const cuerpo = a.mimeType.startsWith("image/")
        ? PNG_1PX
        : Buffer.from(`Contenido simulado de ${a.nombreOriginal}`);
      res.writeHead(200, {
        "Content-Type": a.mimeType,
        "Content-Length": cuerpo.length,
        "Content-Disposition": `inline; filename="${a.nombreOriginal}"`,
        "Cache-Control": "no-store",
      });
      return res.end(cuerpo);
    }
    if (metodo === "GET") return enviar(res, 200, a);
  }

  if (ruta === "/v1/documentos/faltantes" && metodo === "GET") {
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    const estadoH = url.searchParams.get("estadoHabilitacion");
    const filas = estado.profesionales
      .filter(
        (p) => p.id !== ID_PROFESIONAL_CON_ERROR && (!estadoH || p.estadoHabilitacion === estadoH),
      )
      .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, "es"))
      .map((p) => ({
        profesional: { id: p.id, nombreCompleto: p.nombreCompleto, matricula: p.matricula },
        tiposFaltantes: faltantesDe(p.id).map(({ id, codigo, nombre }) => ({ id, codigo, nombre })),
      }))
      .filter((f) => f.tiposFaltantes.length > 0);
    return paginar(res, filas, url);
  }

  return problema(res, 404, "NO_ENCONTRADO");
}

createServer((req, res) => {
  atender(req, res).catch(() => problema(res, 500, "ERROR_INTERNO"));
}).listen(PUERTO, "127.0.0.1", () => {
  console.log(`API simulada en http://127.0.0.1:${PUERTO}`);
});
