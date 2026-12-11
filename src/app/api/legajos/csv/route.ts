import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import type { Profesional } from "@/lib/api/tipos";
import { obtenerSesion } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { leerFiltrosLegajos } from "@/lib/legajos/filtros";
import { legajosACsv } from "@/lib/legajos/csv";

const LIMITE_POR_PAGINA = 100;
const MAXIMA_CANTIDAD_DE_PAGINAS = 20;

/** `legajos-AAAA-MM-DD.csv` con la fecha del usuario (Jujuy), no la del servidor. */
function nombreArchivoCsv(): string {
  const fecha = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Jujuy",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return `legajos-${fecha}.csv`;
}

/**
 * Exportación CSV de los legajos con los filtros actuales de la lista.
 * Recorre hasta 20 páginas de a 100 (tope del backend): con más legajos el archivo
 * queda truncado en 2.000 filas — el resumen de la página ya avisa el alcance.
 * Devuelve JSON en los errores (401/403/400/5xx) y el archivo solo cuando hay datos.
 */
export async function GET(request: Request) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return Response.json({ mensaje: "Inicie sesión para exportar los legajos." }, { status: 401 });
  }
  if (!tienePermiso(sesion, "profesionales.leer")) {
    return Response.json(
      { mensaje: "No tiene permiso para exportar los legajos." },
      { status: 403 },
    );
  }

  const filtros = leerFiltrosLegajos(
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );
  if (filtros.errorQ) {
    return Response.json({ mensaje: filtros.errorQ }, { status: 400 });
  }

  const profesionales: Profesional[] = [];
  try {
    let cursor: string | undefined;
    for (let pagina = 0; pagina < MAXIMA_CANTIDAD_DE_PAGINAS; pagina++) {
      const resultado = await apiServidor().listProfesionales({
        q: filtros.q,
        estadoHabilitacion: filtros.estadoHabilitacion,
        limite: LIMITE_POR_PAGINA,
        cursor,
      });
      profesionales.push(...resultado.datos);
      if (!resultado.siguienteCursor) break;
      cursor = resultado.siguienteCursor;
    }
  } catch (error) {
    const estado = esErrorApi(error) && error.estado > 0 ? error.estado : 500;
    return Response.json(
      { mensaje: mensajeDeError(error, "No pudimos exportar los legajos. Intente de nuevo.") },
      { status: estado },
    );
  }

  return new Response(legajosACsv(profesionales), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombreArchivoCsv()}"`,
      "Cache-Control": "no-store",
    },
  });
}
