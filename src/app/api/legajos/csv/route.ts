import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { obtenerSesion } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { leerTokenSesion } from "@/lib/auth/cookie";
import { nuevoRequestId } from "@/lib/api/cliente";
import { cabecerasDelUsuario } from "@/lib/api/servidor";

/**
 * Descarga de la exportación CSV auditada del backend (`GET /v1/profesionales/exportacion`).
 * El backend decide las columnas según los permisos de la cuenta (los datos personales solo
 * entran si además tiene `datos_personales.leer`), aplica el formato y registra la acción;
 * acá solo se reenvía el archivo con el token del lado del servidor (RN-1.23: la interfaz
 * no muestra ni previsualiza el contenido). El filtro de habilitación activo se reenvía tal cual.
 */
export async function GET(request: Request) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return Response.json({ mensaje: "Inicie sesión para exportar los legajos." }, { status: 401 });
  }
  if (!tienePermiso(sesion, "profesionales.exportar")) {
    return Response.json(
      { mensaje: "No tiene permiso para exportar los legajos." },
      { status: 403 },
    );
  }

  const entrada = new URL(request.url);
  const destino = new URL(
    "/v1/profesionales/exportacion",
    entornoServidor().urlApi.replace(/\/+$/, "") + "/",
  );
  destino.searchParams.set("formato", "csv");
  const estadoHabilitacion = entrada.searchParams.get("estadoHabilitacion");
  if (estadoHabilitacion) destino.searchParams.set("estadoHabilitacion", estadoHabilitacion);

  const cabeceras: Record<string, string> = {
    Accept: "text/csv",
    "X-Tenant-Slug": entornoPublico().tenant,
    "X-Request-Id": nuevoRequestId(),
    // IP y agente del usuario para la auditoría de la exportación en el backend.
    ...(await cabecerasDelUsuario()),
  };
  const token = await leerTokenSesion();
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(destino, { headers: cabeceras, cache: "no-store" });
  } catch {
    return Response.json(
      { mensaje: "No pudimos exportar los legajos. Intente de nuevo." },
      { status: 502 },
    );
  }

  if (!respuesta.ok) {
    const cuerpo = await respuesta.text().catch(() => "");
    let mensaje = "No pudimos exportar los legajos. Intente de nuevo.";
    if (respuesta.status === 403) mensaje = "No tiene permiso para exportar los legajos.";
    try {
      const problema = JSON.parse(cuerpo) as { detail?: string };
      if (respuesta.status === 400 && problema.detail) mensaje = problema.detail;
    } catch {
      // El cuerpo no es JSON: queda el mensaje genérico.
    }
    return Response.json({ mensaje }, { status: respuesta.status });
  }

  // El archivo pasa tal cual: el nombre legajos-AAAAMMDD.csv y el BOM los arma el backend.
  const contenido = await respuesta.arrayBuffer();
  return new Response(contenido, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        respuesta.headers.get("Content-Disposition") ?? 'attachment; filename="legajos.csv"',
      "Cache-Control": "no-store",
    },
  });
}
