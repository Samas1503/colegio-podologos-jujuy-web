import "server-only";
import { apiServidor } from "@/lib/api/servidor";
import type { Profesional, ProfesionalDetalle } from "@/lib/api/tipos";
import { conReintento429, mapearEnParalelo } from "@/lib/credencial/lote";
import { fotosDeProfesionales } from "@/lib/legajos/fotos";

// El listado recorre todo el padrón de habilitados: 100 por página, hasta 20 páginas.
const MAXIMA_CANTIDAD_DE_PAGINAS = 20;
const LIMITE_POR_PAGINA = 100;

/** Habilitado con su resumen de credencial, su formación y su foto. */
export type HabilitadoConCredencial = {
  id: string;
  nombreCompleto: string;
  matricula: string;
  emitidaEn: string | null;
  formacion: ProfesionalDetalle["formacion"];
  fotoUrl: string | null;
};

/**
 * Todos los profesionales habilitados con el estado de su credencial. Es la
 * fuente única del listado, de la impresión en lote y de la emisión en lote:
 * la acción no confía en la lista que arme el cliente.
 * La emisión vigente y la formación solo están en el detalle de cada legajo;
 * se piden de a 4 y con reintento ante el rate limiter de la API.
 */
export async function habilitadosConCredencial(): Promise<HabilitadoConCredencial[]> {
  const api = apiServidor();
  const resumenes: Profesional[] = [];
  let cursor: string | undefined;
  for (let pagina = 0; pagina < MAXIMA_CANTIDAD_DE_PAGINAS; pagina++) {
    const resultado = await api.listProfesionales({
      estadoHabilitacion: "habilitado",
      limite: LIMITE_POR_PAGINA,
      cursor,
    });
    resumenes.push(...resultado.datos);
    if (!resultado.siguienteCursor) break;
    cursor = resultado.siguienteCursor;
  }

  const detalles = await mapearEnParalelo(resumenes, 4, (resumen) =>
    conReintento429(() => api.getProfesional(resumen.id)),
  );
  const fotos = await fotosDeProfesionales();

  return detalles.map((detalle) => ({
    id: detalle.id,
    nombreCompleto: detalle.nombreCompleto,
    matricula: detalle.matricula,
    emitidaEn: detalle.credencial?.emitidaEn ?? null,
    formacion: detalle.formacion,
    fotoUrl: fotos[detalle.id] ?? null,
  }));
}
