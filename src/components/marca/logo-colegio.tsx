import { SITIO } from "@/config/sitio";
import trazados from "@/components/marca/trazados-logo.json";

export type VarianteLogo = "isotipo" | "horizontal" | "vertical" | "insignia" | "sello";
export type TonoLogo = "color" | "blanco" | "negro";

/** Trazo vectorizado: los huecos (mapa de Jujuy, interior, letras) vienen del trazado. */
function Trazo({ d, tinta, transform }: { d: string; tinta: string; transform?: string }) {
  return <path d={d} fill={tinta} fillRule="evenodd" transform={transform} />;
}

/**
 * Logo oficial del Colegio, vectorizado del archivo original. `color` es el
 * verde oficial sobre transparente; `blanco` para fondos oscuros; `negro` para
 * impresión B/N. `insignia` (círculo blanco + emblema verde) ignora `tono`.
 */
export function LogoColegio({
  variante = "horizontal",
  tono = "color",
  titulo = SITIO.nombre,
  decorativo = false,
  className,
}: {
  variante?: VarianteLogo;
  tono?: TonoLogo;
  titulo?: string;
  decorativo?: boolean;
  className?: string;
}) {
  const { tinta } = trazados.paletas[tono];
  const layout = trazados.layout;
  const accesibilidad = decorativo ? { "aria-hidden": true as const } : { role: "img" as const };

  let contenido: React.ReactNode;
  let viewBox: string;
  switch (variante) {
    case "isotipo":
      viewBox = layout.isotipo.viewBox;
      contenido = <Trazo d={trazados.emblema.d} tinta={tinta} />;
      break;
    case "horizontal":
      viewBox = layout.horizontal.viewBox;
      contenido = (
        <>
          <Trazo d={trazados.emblema.d} tinta={tinta} transform={layout.horizontal.emblema} />
          {layout.horizontal.lineas.map((t, i) => (
            <Trazo
              key={i}
              d={trazados.texto[`linea${i + 1}` as keyof typeof trazados.texto].d}
              tinta={tinta}
              transform={t}
            />
          ))}
        </>
      );
      break;
    case "vertical":
      viewBox = layout.vertical.viewBox;
      contenido = (
        <>
          <Trazo d={trazados.emblema.d} tinta={tinta} transform={layout.vertical.emblema} />
          {layout.vertical.lineas.map((t, i) => (
            <Trazo
              key={i}
              d={trazados.texto[`linea${i + 1}` as keyof typeof trazados.texto].d}
              tinta={tinta}
              transform={t}
            />
          ))}
        </>
      );
      break;
    case "insignia":
      // Siempre igual: círculo blanco con el emblema en el verde oficial.
      viewBox = layout.insignia.viewBox;
      contenido = (
        <>
          <circle cx="80" cy="80" r={layout.insignia.circuloR} fill="#FFFFFF" />
          <Trazo
            d={trazados.emblema.d}
            tinta={trazados.verde}
            transform={layout.insignia.emblema}
          />
        </>
      );
      break;
    case "sello": {
      const sl = layout.sello;
      viewBox = sl.viewBox;
      contenido = (
        <>
          <circle
            cx="150"
            cy="150"
            r={sl.anilloExterno}
            fill="none"
            stroke={tinta}
            strokeWidth="2.5"
          />
          <circle
            cx="150"
            cy="150"
            r={sl.anilloInterno}
            fill="none"
            stroke={tinta}
            strokeWidth="1"
          />
          {trazados.sello.textoArriba.map((g, i) => (
            <path key={`a${i}`} d={g.d} fill={tinta} transform={g.transform} />
          ))}
          {trazados.sello.textoAbajo.map((g, i) => (
            <path key={`b${i}`} d={g.d} fill={tinta} transform={g.transform} />
          ))}
          <Trazo d={trazados.emblema.d} tinta={tinta} transform={sl.emblema} />
        </>
      );
      break;
    }
  }

  return (
    <svg viewBox={viewBox} className={className} {...accesibilidad}>
      {decorativo ? null : <title>{titulo}</title>}
      {contenido}
    </svg>
  );
}
