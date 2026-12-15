// API simulada para Playwright. Imita el contrato objetivo de las etapas 0 y 1 del backend
// con datos ficticios. Solo para tests: la app en desarrollo lee el backend real.
import { createServer } from "node:http";
import {
  ACCESO_FICTICIO,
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
// Estado de acceso por contraseña, FUERA del reset global: los proyectos corren en
// paralelo y cada uno muta solo su clave; el beforeEach del spec lo resetea por clave.
const accesoContrasena = Object.fromEntries(
  Object.entries(ACCESO_FICTICIO).map(([clave, acceso]) => [
    clave,
    { contrasena: acceso.contrasenaInicial, debeOfrecerCambio: true },
  ]),
);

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

function problema(res, status, codigo, extra = {}) {
  enviar(
    res,
    status,
    {
      type: "about:blank",
      title: TITULOS[status] ?? "Error",
      status,
      codigo,
      requestId: "00000000-0000-4000-8000-00000000e2e0",
    },
    extra,
  );
}

function cors(req) {
  const origen = req.headers.origin;
  return origen
    ? {
        "Access-Control-Allow-Origin": origen,
        "Access-Control-Allow-Headers": "Accept, Content-Type, X-Tenant-Slug, X-Request-Id",
        "Access-Control-Expose-Headers": "X-Request-Id",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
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
  if (!m || !USUARIOS[m[1]]) return null;
  const u = USUARIOS[m[1]];
  return {
    userId: u.userId,
    tenant: TENANT,
    roles: u.roles,
    profesionalId: u.profesionalId,
    debeOfrecerCambio: accesoContrasena?.[m[1]]?.debeOfrecerCambio ?? false,
  };
}

/** Clave de usuario con contraseña según el identificador (username, DNI o correo). */
function clavePorIdentificador(identificador) {
  const normal = String(identificador ?? "")
    .trim()
    .toLowerCase();
  for (const [clave, acceso] of Object.entries(ACCESO_FICTICIO)) {
    const esDni = /^\d+$/.test(normal) && normal === acceso.dni;
    const esCorreo = normal.includes("@") && normal === acceso.correo.toLowerCase();
    const esUsername = normal === acceso.username;
    if (esDni || esCorreo || esUsername) return clave;
  }
  return null;
}

/** Misma regla del backend: 8+, letra, dígito y especial del set seguro, distinta del DNI. */
function claveDeToken(req) {
  const auth = req.headers.authorization ?? "";
  const m = /^Bearer simulado\.([a-z-]+)$/.exec(auth);
  return m && accesoContrasena?.[m[1]] ? m[1] : null;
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

function faltantesDe(profesionalId) {
  const docs = estado.documentos.filter((d) => d.profesionalId === profesionalId);
  return TIPOS_DOCUMENTO.filter(
    (t) =>
      t.obligatorio && !docs.some((d) => d.tipoDocumento.id === t.id && d.estado === "presentado"),
  );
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
    especialidades: p.especialidades,
    lugarAtencion: p.lugarAtencion,
    datosPersonales: verPersonales ? p.datosPersonales : null,
    datos: p.datos,
    userId: p.userId,
    creadoEn: p.creadoEn,
    actualizadoEn: p.actualizadoEn,
    documentacion: {
      presentados: docs.filter((d) => d.estado === "presentado").length,
      faltantes: faltantesDe(p.id).length,
    },
    credencial: cred ? { id: cred.id, emitidaEn: cred.emitidaEn } : null,
    formacion: formacionPlanaDe(p.id),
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

const vacia = () => ({ titulos: [], certificaciones: [], cursos: [] });
const formacionDe = (id) => estado.formacion.get(id) ?? vacia();
// El backend entrega la formación interna como lista plana discriminada por `tipo`.
const formacionPlanaDe = (id) => {
  const f = formacionDe(id);
  return [
    ...f.titulos.map((t) => ({ ...t, tipo: "titulo" })),
    ...f.certificaciones.map((c) => ({ ...c, tipo: "certificacion" })),
    ...f.cursos.map((c) => ({ ...c, tipo: "curso" })),
  ];
};
function formacionPublica(id) {
  const f = formacionDe(id);
  const limpiar = ({ documentoId, ...resto }) => ({
    ...resto,
    respaldoDocumental: Boolean(documentoId),
  });
  return {
    titulos: f.titulos.map(limpiar),
    certificaciones: f.certificaciones.map(limpiar),
    cursos: f.cursos.map(limpiar),
  };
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
          especialidades: contar(
            profesionales.flatMap((p) => p.especialidades ?? []),
            (e) => e,
          )
            .map(([especialidad, cantidad]) => ({ especialidad, cantidad }))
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
  if (ruta === "/__simulado/reiniciar-acceso" && metodo === "POST") {
    // Reset por clave: los proyectos corren en paralelo y cada uno muta solo su usuario.
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    const clave = cuerpo?.clave;
    if (!clave || !accesoContrasena?.[clave]) return problema(res, 400, "SOLICITUD_INVALIDA");
    accesoContrasena[clave] = {
      contrasena: ACCESO_FICTICIO[clave].contrasenaInicial,
      debeOfrecerCambio: true,
    };
    return enviar(res, 204, undefined);
  }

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
      return problema(res, 429, "DEMASIADAS_SOLICITUDES", { ...extra, "Retry-After": "60" });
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
    return problema(res, 404, "NO_ENCONTRADO", extra);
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
        especialidades: p.especialidades,
        formacion: formacionPublica(p.id),
      });
    }
  }

  if (ruta === "/v1/auth/dev/sesion" && metodo === "POST") {
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    if (!cuerpo || !USUARIOS[cuerpo.usuario]) return problema(res, 400, "SOLICITUD_INVALIDA");
    return enviar(res, 200, {
      accessToken: `simulado.${cuerpo.usuario}`,
      expiraEn: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    });
  }

  if (ruta === "/v1/auth/ingreso" && metodo === "POST") {
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    const clave = cuerpo && clavePorIdentificador(cuerpo.identificador);
    const acceso = clave && accesoContrasena[clave];
    if (!clave || !acceso || acceso.contrasena !== cuerpo.contrasena) {
      return problema(res, 401, "NO_AUTENTICADO");
    }
    return enviar(res, 200, {
      accessToken: `simulado.${clave}`,
      expiraEn: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      debeOfrecerCambio: acceso.debeOfrecerCambio,
    });
  }

  const sesion = sesionDe(req);
  if (!sesion) return problema(res, 401, "NO_AUTENTICADO");
  if (ruta === "/v1/auth/me" && metodo === "GET") return enviar(res, 200, sesion);

  if (ruta === "/v1/auth/cambiar-contrasena" && metodo === "POST") {
    const clave = claveDeToken(req);
    if (!clave) return problema(res, 422, "REGLA_DE_NEGOCIO");
    const cuerpo = await leerCuerpo(req).catch(() => undefined);
    const acceso = accesoContrasena[clave];
    if (!cuerpo?.contrasenaActual || !cuerpo?.contrasenaNueva) {
      return problema(res, 400, "SOLICITUD_INVALIDA");
    }
    if (cuerpo.contrasenaActual !== acceso.contrasena) return problema(res, 401, "NO_AUTENTICADO");
    const n = cuerpo.contrasenaNueva;
    const compuesta =
      n.length >= 8 && /[a-zA-Z]/.test(n) && /[0-9]/.test(n) && /[!@#$%&*?_-]/.test(n);
    if (!compuesta || n === ACCESO_FICTICIO[clave].dni)
      return problema(res, 422, "REGLA_DE_NEGOCIO");
    acceso.contrasena = n;
    acceso.debeOfrecerCambio = false;
    return enviar(res, 204, undefined);
  }

  if (ruta === "/v1/auth/mantener-contrasena-inicial" && metodo === "POST") {
    const clave = claveDeToken(req);
    if (!clave) return problema(res, 422, "REGLA_DE_NEGOCIO");
    const acceso = accesoContrasena[clave];
    if (!acceso.debeOfrecerCambio) return problema(res, 422, "REGLA_DE_NEGOCIO");
    acceso.debeOfrecerCambio = false;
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
      especialidades: p.especialidades,
      fechaAltaMatricula: p.fechaAltaMatricula,
      datosPersonales: p.datosPersonales,
      formacion: formacionPlanaDe(p.id),
      documentacionFaltante: faltantesDe(p.id).map(({ codigo, nombre }) => ({ codigo, nombre })),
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
      return enviar(res, 204);
    }
    if (metodo === "GET") {
      const c = credencialDetalle(p);
      return c ? enviar(res, 200, c) : problema(res, 404, "NO_ENCONTRADO");
    }
    if (metodo === "POST") {
      estado.credenciales.set(p.id, {
        id: `60000000-0000-4000-9000-${String(estado.contadorCredenciales).padStart(12, "0")}`,
        emitidaEn: new Date().toISOString(),
        token: nuevoToken(),
      });
      return enviar(res, 201, credencialDetalle(p));
    }
  }

  if (ruta === "/v1/tipos-documento" && metodo === "GET") {
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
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
