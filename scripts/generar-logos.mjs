/**
 * Regenera los SVG públicos de la marca en public/marca/ a partir de
 * src/components/marca/trazados-logo.json (la misma fuente que LogoColegio).
 * Los trazos fueron vectorizados (potrace) del logo oficial; los huecos son
 * reales (fill-rule="evenodd"), no hay máscaras.
 *
 * Uso: node scripts/generar-logos.mjs
 * Ejecutar después de cambiar cualquier trazado del logo y commitear el resultado.
 * No requiere dependencias. El test src/components/marca/logo-colegio.test.tsx
 * verifica que estos archivos no se desvían del componente.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(readFileSync(join(raiz, "src/components/marca/trazados-logo.json"), "utf8"));
const DESTINO = join(raiz, "public/marca");

const trazo = (d, tinta, transform) =>
  `<path d="${d}" fill="${tinta}" fill-rule="evenodd"${transform ? ` transform="${transform}"` : ""}/>`;

const svg = (viewBox, cuerpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${cuerpo}</svg>`;

function isotipo(tinta) {
  return svg(T.layout.isotipo.viewBox, trazo(T.emblema.d, tinta));
}

function horizontal(tinta) {
  const h = T.layout.horizontal;
  return svg(
    h.viewBox,
    trazo(T.emblema.d, tinta, h.emblema) +
      h.lineas.map((t, i) => trazo(T.texto[`linea${i + 1}`].d, tinta, t)).join(""),
  );
}

function vertical(tinta) {
  const v = T.layout.vertical;
  return svg(
    v.viewBox,
    trazo(T.emblema.d, tinta, v.emblema) +
      v.lineas.map((t, i) => trazo(T.texto[`linea${i + 1}`].d, tinta, t)).join(""),
  );
}

function insignia() {
  const i = T.layout.insignia;
  return svg(
    i.viewBox,
    `<circle cx="80" cy="80" r="${i.circuloR}" fill="#FFFFFF"/>` +
      trazo(T.emblema.d, T.verde, i.emblema),
  );
}

function sello(tinta) {
  const s = T.layout.sello;
  const anillo = (r, w) =>
    `<circle cx="150" cy="150" r="${r}" fill="none" stroke="${tinta}" stroke-width="${w}"/>`;
  const glifos = (lista) =>
    lista.map((g) => `<path d="${g.d}" fill="${tinta}" transform="${g.transform}"/>`).join("");
  return svg(
    s.viewBox,
    anillo(s.anilloExterno, 2.5) +
      anillo(s.anilloInterno, 1) +
      glifos(T.sello.textoArriba) +
      glifos(T.sello.textoAbajo) +
      trazo(T.emblema.d, tinta, s.emblema),
  );
}

/** icon.svg: cuadrado blanco redondeado con el emblema verde centrado (misma escala visual que antes). */
function iconSvg() {
  // coords del trazo 2x: centro visual (175.75, 370.5); 52 de 64px de alto
  const emb = `<path d="${T.emblema.d}" fill="#0D8B3D" fill-rule="evenodd" transform="translate(32 32) scale(0.0703) translate(-175.75 -370.5)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFFFFF"/>${emb}</svg>`;
}

const P = T.paletas;
const salidas = [
  ...["color", "blanco", "negro"].map((t) => [`isotipo-${t}.svg`, isotipo(P[t].tinta)]),
  ...["color", "blanco", "negro"].map((t) => [`logo-horizontal-${t}.svg`, horizontal(P[t].tinta)]),
  ...["color", "blanco", "negro"].map((t) => [`logo-vertical-${t}.svg`, vertical(P[t].tinta)]),
  ["insignia.svg", insignia()],
  ...["color", "blanco", "negro"].map((t) => [`sello-${t}.svg`, sello(P[t].tinta)]),
];

mkdirSync(DESTINO, { recursive: true });
for (const [nombre, contenido] of salidas) {
  writeFileSync(join(DESTINO, nombre), contenido + "\n");
  console.log("escrito", nombre);
}
writeFileSync(join(raiz, "src/app/icon.svg"), iconSvg() + "\n");
console.log("escrito src/app/icon.svg");
