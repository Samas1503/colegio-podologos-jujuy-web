import "server-only";
import { apiServidor } from "@/lib/api/servidor";
import type { Archivo } from "@/lib/api/tipos";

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

/**
 * Foto más nueva de un legajo como URL del proxy BFF, o null. Sirve para la ficha,
 * «Mi legajo» y la credencial; los errores (403, 404) se tratan como «sin foto».
 */
export async function fotoDeProfesional(profesionalId: string): Promise<string | null> {
  try {
    const { datos } = await apiServidor().listArchivos({
      contexto: "profesionales/foto",
      entidadId: profesionalId,
      limite: 1,
    });
    const archivo = datos[0];
    return archivo ? `/api/archivos/${archivo.id}/contenido` : null;
  } catch {
    return null;
  }
}

/**
 * Foto más nueva dentro de una lista de archivos ya cargada (el perfil la pide
 * con `limite: 20` para la actividad y reutiliza el resultado para la foto).
 */
export function fotoEnArchivos(archivos: Archivo[]): string | null {
  const foto = archivos.find((archivo) => archivo.contexto === "profesionales/foto");
  return foto ? `/api/archivos/${foto.id}/contenido` : null;
}
