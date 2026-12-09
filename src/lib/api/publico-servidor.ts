import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { ErrorApi, esErrorApi } from "@/lib/api/errores";
import { crearRecursosApi } from "@/lib/api/recursos";
import type { FiltrosContenidosPublicos, FiltrosPadron } from "@/lib/api/tipos";

/**
 * Datos públicos de la etapa 3 pedidos desde el servidor de Next, sin cookies ni token,
 * con caché compartida (RN-0.37): padrón 60 s y contenidos 300 s. Las actions del panel
 * invalidan con las etiquetas de ETIQUETAS_CACHE.
 * Un error de la API no se cachea: la función lanza y la página muestra el estado de error.
 * Los errores que cruzan `use cache` pierden su clase, por eso viajan serializados en el mensaje
 * y se reconstruyen como `ErrorApi` afuera del scope cacheado.
 */
const PREFIJO = "ErrorApi:";

async function conErrorSerializable<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (esErrorApi(error)) {
      throw new Error(
        PREFIJO +
          JSON.stringify({ estado: error.estado, ruta: error.ruta, problema: error.problema }),
      );
    }
    throw error;
  }
}

async function reconstruirError<T>(promesa: Promise<T>): Promise<T> {
  try {
    return await promesa;
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "";
    if (mensaje.startsWith(PREFIJO)) {
      const { estado, ruta, problema } = JSON.parse(mensaje.slice(PREFIJO.length));
      throw new ErrorApi(estado, ruta, problema);
    }
    throw error;
  }
}
function api() {
  return crearRecursosApi(
    crearClienteApi({ baseUrl: entornoServidor().urlApi, tenantSlug: entornoPublico().tenant }),
    entornoPublico().tenant,
  );
}

export const ETIQUETAS_CACHE = {
  padron: "padron",
  contenidos: (tipo: string) => `contenidos:${tipo}`,
  contenido: (id: string) => `contenido:${id}`,
  perfil: (id: string) => `perfil:${id}`,
} as const;

async function padronPublicoCacheado(filtros: FiltrosPadron) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag(ETIQUETAS_CACHE.padron);
  return conErrorSerializable(() => api().getPadronPublico(filtros));
}

export function padronPublico(filtros: FiltrosPadron) {
  return reconstruirError(padronPublicoCacheado(filtros));
}

async function contenidosPublicosCacheado(filtros: FiltrosContenidosPublicos) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag(ETIQUETAS_CACHE.contenidos(filtros.tipo ?? "todos"));
  return conErrorSerializable(() => api().listContenidosPublicos(filtros));
}

export function contenidosPublicos(filtros: FiltrosContenidosPublicos) {
  return reconstruirError(contenidosPublicosCacheado(filtros));
}

async function contenidoPublicoCacheado(contenidoId: string) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag(ETIQUETAS_CACHE.contenido(contenidoId));
  return conErrorSerializable(() => api().getContenidoPublico(contenidoId));
}

export function contenidoPublico(contenidoId: string) {
  return reconstruirError(contenidoPublicoCacheado(contenidoId));
}

async function perfilPublicoCacheado(profesionalId: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag(ETIQUETAS_CACHE.perfil(profesionalId), ETIQUETAS_CACHE.padron);
  return conErrorSerializable(() => api().getPerfilPublico(profesionalId));
}

export function perfilPublico(profesionalId: string) {
  return reconstruirError(perfilPublicoCacheado(profesionalId));
}
