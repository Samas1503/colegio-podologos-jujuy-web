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
        "Access-Control-Allow-Headers": "Accept, Content-Type, X-Tenant-Slug",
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

function sesionDe(req) {
  const auth = req.headers.authorization ?? "";
  const m = /^Bearer simulado\.([a-z-]+)$/.exec(auth);
  if (!m || !USUARIOS[m[1]]) return null;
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

function paginar(res, filas, url) {
  const limite = Math.min(100, Math.max(1, Number(url.searchParams.get("limite") ?? 50) || 50));
  const cursor = url.searchParams.get("cursor");
  const desde = cursor ? decodificar(cursor) : 0;
  if (desde === null) return problema(res, 400, "SOLICITUD_INVALIDA");
  const datos = filas.slice(desde, desde + limite);
  const siguiente = desde + limite < filas.length ? codificar(desde + limite) : null;
  enviar(res, 200, { datos, siguienteCursor: siguiente });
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

function detalle(p) {
  const docs = estado.documentos.filter((d) => d.profesionalId === p.id);
  const cred = estado.credenciales.get(p.id);
  return {
    ...resumen(p),
    datos: p.datos,
    userId: p.userId,
    creadoEn: p.creadoEn,
    actualizadoEn: p.actualizadoEn,
    documentacion: {
      presentados: docs.filter((d) => d.estado === "presentado").length,
      faltantes: faltantesDe(p.id).length,
    },
    credencial: cred ? { id: cred.id, emitidaEn: cred.emitidaEn } : null,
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

const permitido = (sesion, roles) => sesion.roles.some((r) => roles.includes(r));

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
    if (sesion.roles.includes("paciente")) return problema(res, 403, "SIN_PERMISO");
    return enviar(res, 200, sesion);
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
    return enviar(res, 201, detalle(p), { Location: `/v1/profesionales/${p.id}` });
  }

  const mProf = /^\/v1\/profesionales\/([^/]+)(\/credencial(\/revocar)?)?$/.exec(ruta);
  if (mProf) {
    const [, id, subruta, revocar] = mProf;
    if (!permitido(sesion, ROLES_LECTURA)) return problema(res, 403, "SIN_PERMISO");
    if (id === ID_PROFESIONAL_CON_ERROR) return problema(res, 500, "ERROR_INTERNO");
    const p = estado.profesionales.find((x) => x.id === id);
    if (!p) return problema(res, 404, "NO_ENCONTRADO");
    if (!subruta) {
      if (metodo === "GET") return enviar(res, 200, detalle(p));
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
        return enviar(res, 200, detalle(p));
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
