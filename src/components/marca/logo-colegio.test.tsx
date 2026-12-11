import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LogoColegio, type VarianteLogo, type TonoLogo } from "./logo-colegio";

/**
 * Los SVG de public/marca/ los genera scripts/generar-logos.mjs desde el mismo
 * JSON que el componente: este test detecta si alguno se desvía.
 * Compara la secuencia ordenada de elementos de dibujo (tag + atributos),
 * ignorando ids, aria y el <title>.
 */
const DESTINO = join(__dirname, "../../../public/marca");

const ATRIBUTOS = [
  "d",
  "cx",
  "cy",
  "r",
  "x",
  "y",
  "width",
  "height",
  "fill",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "transform",
];

function elementos(svg: string) {
  const lista: string[] = [];
  const re = /<(circle|path|rect|g)(\s[^>]*)?>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const attrs = m[2] ?? "";
    const vals = ATRIBUTOS.map((a) => {
      const am = new RegExp(`\\s${a}="([^"]*)"`).exec(attrs);
      return am ? `${a}=${am[1]}` : null;
    }).filter(Boolean);
    lista.push(`${m[1]}(${vals.join(",")})`);
  }
  return lista;
}

const CASOS: [string, VarianteLogo, TonoLogo][] = [
  ...(["color", "blanco", "negro"] as TonoLogo[]).map((t): [string, VarianteLogo, TonoLogo] => [
    `isotipo-${t}.svg`,
    "isotipo",
    t,
  ]),
  ...(["color", "blanco", "negro"] as TonoLogo[]).map((t): [string, VarianteLogo, TonoLogo] => [
    `logo-horizontal-${t}.svg`,
    "horizontal",
    t,
  ]),
  ...(["color", "blanco", "negro"] as TonoLogo[]).map((t): [string, VarianteLogo, TonoLogo] => [
    `logo-vertical-${t}.svg`,
    "vertical",
    t,
  ]),
  ["insignia.svg", "insignia", "color"],
  ...(["color", "blanco", "negro"] as TonoLogo[]).map((t): [string, VarianteLogo, TonoLogo] => [
    `sello-${t}.svg`,
    "sello",
    t,
  ]),
];

describe("logo del Colegio", () => {
  it("cubre exactamente los 13 archivos de public/marca", () => {
    const archivos = readdirSync(DESTINO)
      .filter((f) => f.endsWith(".svg"))
      .sort();
    expect(archivos).toEqual(CASOS.map((c) => c[0]).sort());
  });

  it.each(CASOS)("%s no se desvía de <LogoColegio>", (archivo, variante, tono) => {
    const generado = readFileSync(join(DESTINO, archivo), "utf8");
    const render = renderToStaticMarkup(<LogoColegio variante={variante} tono={tono} decorativo />);
    expect(elementos(render)).toEqual(elementos(generado));
  });
});
