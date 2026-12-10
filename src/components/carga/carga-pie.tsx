export function CargaPie({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-48 flex-col items-center justify-center gap-5 py-10"
    >
      <div aria-hidden="true" className="flex items-end gap-4 text-primary">
        {[0, 1, 2].map((paso) => (
          <svg key={paso} viewBox="0 0 64 64" className="huella-paso size-9 -rotate-12">
            <ellipse cx="32" cy="40" rx="14" ry="17" fill="currentColor" />
            <circle cx="18" cy="23" r="6" fill="currentColor" />
            <circle cx="30" cy="16" r="6" fill="currentColor" />
            <circle cx="42" cy="18" r="6" fill="currentColor" />
            <circle cx="50" cy="28" r="5" fill="currentColor" />
          </svg>
        ))}
      </div>
      <p className="text-lg font-bold text-muted-foreground">{texto}</p>
    </div>
  );
}
