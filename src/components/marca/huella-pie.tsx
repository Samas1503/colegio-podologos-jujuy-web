/** Huella del logo del Colegio: silueta propia en SVG, hereda el color del texto. */
export function HuellaPie({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className}>
      <ellipse cx="32" cy="40" rx="14" ry="17" fill="currentColor" />
      <circle cx="18" cy="23" r="6" fill="currentColor" />
      <circle cx="30" cy="16" r="6" fill="currentColor" />
      <circle cx="42" cy="18" r="6" fill="currentColor" />
      <circle cx="50" cy="28" r="5" fill="currentColor" />
    </svg>
  );
}
