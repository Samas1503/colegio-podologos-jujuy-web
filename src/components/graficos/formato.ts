const NUMERO = new Intl.NumberFormat("es-AR");

/** Número con separador de miles de Argentina («1.234»). */
export function formatearNumero(valor: number): string {
  return NUMERO.format(valor);
}

/** Porcentaje entero de `parte` sobre `total`; 0 si el total es 0. */
export function porcentaje(parte: number, total: number): number {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

/** Proporción 0–1 de `valor` respecto del máximo (0 si el máximo no es positivo). */
export function proporcion(valor: number, maximo: number): number {
  return maximo > 0 ? Math.max(0, Math.min(1, valor / maximo)) : 0;
}

/**
 * Trazado suave (Catmull-Rom convertido a Bézier cúbica) por los puntos dados.
 * Con un solo punto devuelve un segmento horizontal para que la línea se vea.
 * `limitesY` acota los puntos de control para que la curva no pase debajo del cero.
 */
export function trazadoSuave(
  puntos: readonly (readonly [number, number])[],
  limitesY?: readonly [number, number],
): string {
  if (puntos.length === 0) return "";
  if (puntos.length === 1) {
    const [x, y] = puntos[0]!;
    return `M${x - 1},${y} L${x + 1},${y}`;
  }
  let d = `M${puntos[0]![0]},${puntos[0]![1]}`;
  for (let i = 0; i < puntos.length - 1; i++) {
    const p0 = puntos[i - 1] ?? puntos[i]!;
    const p1 = puntos[i]!;
    const p2 = puntos[i + 1]!;
    const p3 = puntos[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const acotar = (v: number) => (limitesY ? Math.min(Math.max(v, limitesY[0]), limitesY[1]) : v);
    const c1y = acotar(p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = acotar(p2[1] - (p3[1] - p1[1]) / 6);
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
