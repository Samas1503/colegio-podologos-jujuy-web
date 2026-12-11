import Image from "next/image";

/**
 * Nombre de archivo de public/marca/ (sin extensión), generados por
 * scripts/generar-logos.mjs. Preferir esto sobre <LogoColegio> en el cromo del
 * sitio: el SVG queda cacheable y el JSON fuera del bundle del cliente.
 */
export type ArchivoLogo =
  | "isotipo-color"
  | "isotipo-blanco"
  | "isotipo-negro"
  | "logo-horizontal-color"
  | "logo-horizontal-blanco"
  | "logo-horizontal-negro"
  | "logo-vertical-color"
  | "logo-vertical-blanco"
  | "logo-vertical-negro"
  | "insignia"
  | "sello-color"
  | "sello-blanco"
  | "sello-negro";

/** Dimensiones intrínsecas tomadas del viewBox de cada archivo generado. */
const DIMENSIONES: Record<ArchivoLogo, { width: number; height: number }> = {
  "isotipo-color": { width: 360, height: 740 },
  "isotipo-blanco": { width: 360, height: 740 },
  "isotipo-negro": { width: 360, height: 740 },
  "logo-horizontal-color": { width: 588, height: 374 },
  "logo-horizontal-blanco": { width: 588, height: 374 },
  "logo-horizontal-negro": { width: 588, height: 374 },
  "logo-vertical-color": { width: 402, height: 620 },
  "logo-vertical-blanco": { width: 402, height: 620 },
  "logo-vertical-negro": { width: 402, height: 620 },
  insignia: { width: 160, height: 160 },
  "sello-color": { width: 300, height: 300 },
  "sello-blanco": { width: 300, height: 300 },
  "sello-negro": { width: 300, height: 300 },
};

export function ImagenLogo({
  archivo,
  className,
  alt = "",
  prioridad = false,
}: {
  archivo: ArchivoLogo;
  className?: string;
  alt?: string;
  prioridad?: boolean;
}) {
  return (
    <Image
      unoptimized
      src={`/marca/${archivo}.svg`}
      {...DIMENSIONES[archivo]}
      className={className}
      alt={alt}
      loading={prioridad ? "eager" : undefined}
    />
  );
}
