/**
 * Paginación y espejado del lote de credenciales para imprenta:
 * hojas A4 de 10 piezas (2 columnas × 5 filas de 85 × 55 mm). Los dorsos se
 * espejan por fila para que, al imprimir a doble faz por el borde largo,
 * el dorso de cada tarjeta quede detrás de su frente.
 */

import { esErrorApi } from "@/lib/api/errores";

export const PIEZAS_POR_HOJA = 10;
export const COLUMNAS_HOJA = 2;

/** Corta `items` en hojas de `porHoja` piezas; la última puede quedar incompleta. */
export function paginar<T>(items: T[], porHoja = PIEZAS_POR_HOJA): T[][] {
  const hojas: T[][] = [];
  for (let i = 0; i < items.length; i += porHoja) {
    hojas.push(items.slice(i, i + porHoja));
  }
  return hojas;
}

/**
 * Invierte el orden dentro de cada fila de `columnas`, manteniendo las filas.
 * Con la hoja física volteada por el borde largo, la columna izquierda del frente
 * queda a la derecha: así la pieza N sigue pegada a su propio frente.
 */
export function espejarFilas<T>(hoja: T[], columnas = COLUMNAS_HOJA): T[] {
  const resultado: T[] = [];
  for (let i = 0; i < hoja.length; i += columnas) {
    resultado.push(...hoja.slice(i, i + columnas).reverse());
  }
  return resultado;
}

const dormir = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

/**
 * Envuelve una consulta a la API con reintentos ante 429 (límite de velocidad):
 * hasta `reintentos` esperas crecientes (~600 ms por intento). Otros errores
 * propagan sin reintentar.
 */
export async function conReintento429<R>(tarea: () => Promise<R>, reintentos = 4): Promise<R> {
  for (let intento = 0; ; intento++) {
    try {
      return await tarea();
    } catch (error) {
      if (!esErrorApi(error) || error.estado !== 429 || intento >= reintentos) throw error;
      await dormir(600 * (intento + 1));
    }
  }
}

/**
 * Ejecuta `tarea` sobre cada item con un máximo de `paralelo` promesas a la vez,
 * preservando el orden. Los errores no se tragan: propagan como cualquier await.
 */
export async function mapearEnParalelo<T, R>(
  items: T[],
  paralelo: number,
  tarea: (item: T) => Promise<R>,
): Promise<R[]> {
  const resultados = new Array<R>(items.length);
  let proximo = 0;
  const trabajadores = Array.from({ length: Math.min(paralelo, items.length) }, async () => {
    while (proximo < items.length) {
      const indice = proximo;
      proximo += 1;
      resultados[indice] = await tarea(items[indice]);
    }
  });
  await Promise.all(trabajadores);
  return resultados;
}
