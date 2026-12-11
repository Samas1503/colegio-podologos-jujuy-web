/**
 * Temas de color del sitio. Verde y oro siguen siendo la identidad del Colegio (encabezado,
 * pie, barra lateral y botones principales); cada tema cambia el fondo de página y cuatro
 * acentos que se usan en tarjetas, gráficos, etiquetas, calendario y portadas.
 *
 * Fuente única: el layout raíz genera el CSS con `cssDeTemas()` y aplica el tema guardado
 * con `scriptTema()` antes de pintar. `temas.test.ts` verifica los contrastes AA de cada tema.
 * Los estados (habilitado, pendiente, no habilitado, error) no cambian con el tema.
 */

export const IDS_TEMA = [
  "quebrada",
  "salinas",
  "carnaval",
  "yungas",
  "atardecer",
  "institucional",
] as const;

export type IdTema = (typeof IDS_TEMA)[number];

export const TEMA_POR_DEFECTO: IdTema = "quebrada";

/** Clave de `localStorage` donde queda el tema elegido en ese navegador. */
export const CLAVE_TEMA = "cp-tema";

export type Acento = {
  /** Superficie llena: tarjetas destacadas, barras, marcadores. */
  base: string;
  /** Texto e íconos sobre `base` y sobre `degradado` (≥ 4,5:1). */
  contraste: string;
  /** Texto e íconos del acento sobre blanco, sobre el fondo y sobre `suave` (≥ 4,5:1). */
  texto: string;
  /** Fondo teñido de etiquetas y bloques suaves. */
  suave: string;
  /** Borde de etiquetas y bloques suaves (decorativo, siempre acompaña a un texto). */
  borde: string;
  /** Segundo color del degradado de las tarjetas. */
  degradado: string;
};

export type Tema = {
  id: IdTema;
  nombre: string;
  /** Una línea para el selector: de dónde salen los colores. */
  inspiracion: string;
  /** Fondo de página (reemplaza `--background`). */
  fondo: string;
  /** Capa decorativa del fondo de página: gradientes suaves o `none`. */
  decorado: string;
  /**
   * 1: cursos e información · 2: eventos · 3: destacados y alertas suaves · 4: avisos.
   * Son decorativos: el significado siempre va en texto.
   */
  acentos: readonly [Acento, Acento, Acento, Acento];
  /** Series de gráficos, con contraste ≥ 3:1 sobre blanco. */
  graficos: readonly [string, string, string, string, string, string];
};

export const TEMAS: readonly Tema[] = [
  {
    id: "quebrada",
    nombre: "Quebrada",
    inspiracion: "Los tonos tierra del Cerro de los Siete Colores.",
    fondo: "#f6f3ee",
    decorado:
      "radial-gradient(60rem 30rem at 0% -10%, rgb(163 68 31 / 0.08), transparent 70%), radial-gradient(50rem 28rem at 100% 0%, rgb(31 101 158 / 0.08), transparent 70%)",
    acentos: [
      {
        base: "#1f659e",
        contraste: "#ffffff",
        texto: "#1f659e",
        suave: "#e9f1f9",
        borde: "#bcd4ea",
        degradado: "#2a74b0",
      },
      {
        base: "#6b3e91",
        contraste: "#ffffff",
        texto: "#6b3e91",
        suave: "#f2ecf8",
        borde: "#d7c6e8",
        degradado: "#7d4fa3",
      },
      {
        base: "#a3441f",
        contraste: "#ffffff",
        texto: "#a3441f",
        suave: "#fbede7",
        borde: "#edc4b3",
        degradado: "#b4502a",
      },
      {
        base: "#8a5a12",
        contraste: "#ffffff",
        texto: "#8a5a12",
        suave: "#f9f1e1",
        borde: "#e6d0a2",
        degradado: "#9c6614",
      },
    ],
    graficos: ["#0b5d3b", "#1f659e", "#6b3e91", "#a3441f", "#8a5a12", "#0f6e6e"],
  },
  {
    id: "salinas",
    nombre: "Salinas",
    inspiracion: "Pasteles de las Salinas Grandes y el cielo de la Puna.",
    fondo: "#f7f8fc",
    decorado:
      "radial-gradient(55rem 30rem at 0% 0%, rgb(220 212 250 / 0.55), transparent 70%), radial-gradient(50rem 30rem at 100% 10%, rgb(201 238 221 / 0.6), transparent 70%), radial-gradient(40rem 26rem at 60% 100%, rgb(251 213 194 / 0.45), transparent 70%)",
    acentos: [
      {
        base: "#dcd4fa",
        contraste: "#2b2163",
        texto: "#4a3aa8",
        suave: "#f2effe",
        borde: "#c8bdf4",
        degradado: "#ece7fe",
      },
      {
        base: "#c9eedd",
        contraste: "#0f4430",
        texto: "#1b6a4c",
        suave: "#eaf8f1",
        borde: "#a6dec6",
        degradado: "#e1f6ec",
      },
      {
        base: "#fbd5c2",
        contraste: "#5e240e",
        texto: "#9c4129",
        suave: "#fef0e8",
        borde: "#f4bca2",
        degradado: "#fde6da",
      },
      {
        base: "#cce3f9",
        contraste: "#103d69",
        texto: "#235d95",
        suave: "#ecf4fd",
        borde: "#a7cbf1",
        degradado: "#e2eefc",
      },
    ],
    graficos: ["#7562d6", "#2f8f6a", "#c9643c", "#3a7fc0", "#0b5d3b", "#b4508a"],
  },
  {
    id: "carnaval",
    nombre: "Carnaval",
    inspiracion: "Las serpentinas y el papel picado del Carnaval de Humahuaca.",
    fondo: "#fff8f1",
    decorado:
      "radial-gradient(45rem 26rem at 0% 0%, rgb(179 22 110 / 0.10), transparent 70%), radial-gradient(45rem 26rem at 100% 0%, rgb(0 114 122 / 0.10), transparent 70%), radial-gradient(40rem 24rem at 50% 100%, rgb(176 72 5 / 0.08), transparent 70%)",
    acentos: [
      {
        base: "#b3166e",
        contraste: "#ffffff",
        texto: "#b3166e",
        suave: "#fde8f3",
        borde: "#f2b3d4",
        degradado: "#c81f7d",
      },
      {
        base: "#b04805",
        contraste: "#ffffff",
        texto: "#a84404",
        suave: "#fdeee3",
        borde: "#f3c39f",
        degradado: "#c2530a",
      },
      {
        base: "#00727a",
        contraste: "#ffffff",
        texto: "#00727a",
        suave: "#e2f5f6",
        borde: "#9fd8dc",
        degradado: "#008089",
      },
      {
        base: "#5a2cc4",
        contraste: "#ffffff",
        texto: "#5a2cc4",
        suave: "#efe9fc",
        borde: "#cbbcf4",
        degradado: "#7044dc",
      },
    ],
    graficos: ["#b3166e", "#c2530a", "#00727a", "#5a2cc4", "#0b5d3b", "#9a7200"],
  },
  {
    id: "yungas",
    nombre: "Yungas",
    inspiracion: "La selva de las yungas jujeñas y la flor del lapacho.",
    fondo: "#f1f6f1",
    decorado:
      "radial-gradient(55rem 30rem at 0% 0%, rgb(45 106 51 / 0.10), transparent 70%), radial-gradient(45rem 26rem at 100% 5%, rgb(163 48 108 / 0.08), transparent 70%)",
    acentos: [
      {
        base: "#2d6a33",
        contraste: "#ffffff",
        texto: "#2d6a33",
        suave: "#e7f2e8",
        borde: "#b5d6b8",
        degradado: "#367a3d",
      },
      {
        base: "#0e6b6b",
        contraste: "#ffffff",
        texto: "#0e6b6b",
        suave: "#e2f3f2",
        borde: "#a8d8d6",
        degradado: "#127c7b",
      },
      {
        base: "#a3306c",
        contraste: "#ffffff",
        texto: "#a3306c",
        suave: "#fbe9f2",
        borde: "#ecb6d2",
        degradado: "#b63d7c",
      },
      {
        base: "#56690f",
        contraste: "#ffffff",
        texto: "#56690f",
        suave: "#f1f5e1",
        borde: "#ced99f",
        degradado: "#637812",
      },
    ],
    graficos: ["#2d6a33", "#0e6b6b", "#a3306c", "#56690f", "#1f659e", "#8a5a12"],
  },
  {
    id: "atardecer",
    nombre: "Atardecer",
    inspiracion: "El cielo de la Puna al caer el sol: índigo, magenta y coral.",
    fondo: "#f8f5fa",
    decorado:
      "linear-gradient(180deg, rgb(59 61 158 / 0.07), transparent 22rem), radial-gradient(50rem 26rem at 100% 0%, rgb(173 67 48 / 0.10), transparent 70%), radial-gradient(45rem 24rem at 0% 10%, rgb(155 30 98 / 0.08), transparent 70%)",
    acentos: [
      {
        base: "#3b3d9e",
        contraste: "#ffffff",
        texto: "#3b3d9e",
        suave: "#ecedfa",
        borde: "#c3c4ee",
        degradado: "#4f52b8",
      },
      {
        base: "#9b1e62",
        contraste: "#ffffff",
        texto: "#9b1e62",
        suave: "#fbe8f1",
        borde: "#e9b2cf",
        degradado: "#b02c74",
      },
      {
        base: "#ad4330",
        contraste: "#ffffff",
        texto: "#ad4330",
        suave: "#fcece8",
        borde: "#efc0b5",
        degradado: "#bd4f3a",
      },
      {
        base: "#8c5600",
        contraste: "#ffffff",
        texto: "#8c5600",
        suave: "#faf0df",
        borde: "#e8cf9c",
        degradado: "#9d6200",
      },
    ],
    graficos: ["#3b3d9e", "#9b1e62", "#ad4330", "#8c5600", "#0b5d3b", "#6b3e91"],
  },
  {
    id: "institucional",
    nombre: "Institucional",
    inspiracion: "Sobria, en verde y oro, como la credencial.",
    fondo: "#f4f7f4",
    decorado: "none",
    acentos: [
      {
        base: "#0b5d3b",
        contraste: "#ffffff",
        texto: "#0b5d3b",
        suave: "#e6f0ea",
        borde: "#b7cfc0",
        degradado: "#1f7a4d",
      },
      {
        base: "#0f5e5a",
        contraste: "#ffffff",
        texto: "#0f5e5a",
        suave: "#e3f1ef",
        borde: "#b0d3cf",
        degradado: "#16716c",
      },
      {
        base: "#7a5c14",
        contraste: "#ffffff",
        texto: "#7a5c14",
        suave: "#f6f0e1",
        borde: "#dfcc9c",
        degradado: "#8a6a1f",
      },
      {
        base: "#06402a",
        contraste: "#ffffff",
        texto: "#06402a",
        suave: "#e3ece6",
        borde: "#b3c7bb",
        degradado: "#0b5d3b",
      },
    ],
    graficos: ["#0b5d3b", "#1f7a4d", "#8a6a1f", "#06402a", "#4e7d63", "#0f5e5a"],
  },
];

export function esIdTema(valor: unknown): valor is IdTema {
  return typeof valor === "string" && (IDS_TEMA as readonly string[]).includes(valor);
}

export function temaPorId(id: IdTema): Tema {
  return TEMAS.find((tema) => tema.id === id) ?? TEMAS[0]!;
}

function variablesDe(tema: Tema): string {
  const acentos = tema.acentos.flatMap((acento, i) => {
    const n = i + 1;
    return [
      `--acento-${n}:${acento.base}`,
      `--acento-${n}-contraste:${acento.contraste}`,
      `--acento-${n}-texto:${acento.texto}`,
      `--acento-${n}-suave:${acento.suave}`,
      `--acento-${n}-borde:${acento.borde}`,
      `--acento-${n}-degradado:${acento.degradado}`,
    ];
  });
  const graficos = tema.graficos.map((color, i) => `--grafico-${i + 1}:${color}`);
  return [
    `--background:${tema.fondo}`,
    `--fondo-decorado:${tema.decorado}`,
    ...acentos,
    ...graficos,
  ].join(";");
}

/**
 * CSS de todos los temas. `html[data-tema]` gana a `:root` de `globals.css`; el tema por
 * defecto también aplica si el atributo falta (por ejemplo, en un render aislado).
 */
export function cssDeTemas(): string {
  return TEMAS.map((tema) => {
    const selector =
      tema.id === TEMA_POR_DEFECTO
        ? `:root:not([data-tema]),html[data-tema="${tema.id}"]`
        : `html[data-tema="${tema.id}"]`;
    return `${selector}{${variablesDe(tema)}}`;
  }).join("\n");
}

/** Script en línea del `<head>`: aplica el tema guardado antes de la primera pintura. */
export function scriptTema(): string {
  return `(function(){try{var t=localStorage.getItem(${JSON.stringify(CLAVE_TEMA)});if(${JSON.stringify(IDS_TEMA)}.indexOf(t)>-1)document.documentElement.setAttribute("data-tema",t)}catch(e){}})()`;
}
