import trazados from "@/components/marca/trazados-logo.json";

/**
 * Huella del emblema oficial del Colegio (los dedos, la planta en forma de gota
 * y el caduceo), extraída de la vectorización del logo: la misma forma que en
 * la credencial y el membrete. Hereda el color del texto.
 */
export function HuellaPie({ className }: { className?: string }) {
  return (
    <svg viewBox={trazados.huella.viewBox} className={className}>
      <path d={trazados.huella.d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
