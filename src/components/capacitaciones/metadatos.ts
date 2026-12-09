import type { Metadata } from "next";
import { contenidoPublico } from "@/lib/api/publico-servidor";
import { recortar, textoPlano } from "./formato-fechas";

/**
 * Metadata del detalle de una capacitación. Usa `contenidoPublico`, que está cacheada:
 * la página la vuelve a llamar sin repetir la consulta a la API.
 */
export async function metadatosCapacitacion(id: string, porDefecto: string): Promise<Metadata> {
  try {
    const contenido = await contenidoPublico(id);
    const descripcion = recortar(textoPlano(contenido.cuerpo)) || porDefecto;
    return {
      title: contenido.titulo,
      description: descripcion,
      openGraph: { title: contenido.titulo, description: descripcion },
    };
  } catch {
    return { title: "Capacitación no encontrada", description: porDefecto };
  }
}
