import "server-only";
import { apiServidor } from "@/lib/api/servidor";

/**
 * Mapa `profesionalId → URL del proxy BFF` con la foto más nueva de cada legajo
 * (`listArchivos` ya devuelve los archivos más recientes primero). Cualquier
 * error —por ejemplo 403 sin `archivos.leer` o una API sin el endpoint—
 * devuelve `{}`: la lista sigue mostrando las iniciales en el avatar.
 */
export async function fotosDeProfesionales(): Promise<Record<string, string>> {
  try {
    const { datos } = await apiServidor().listArchivos({
      contexto: "profesionales/foto",
      limite: 100,
    });
    const fotos: Record<string, string> = {};
    for (const archivo of datos) {
      if (!archivo.entidadId || fotos[archivo.entidadId]) continue;
      fotos[archivo.entidadId] = `/api/archivos/${archivo.id}/contenido`;
    }
    return fotos;
  } catch {
    return {};
  }
}
