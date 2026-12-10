import { HuellaPie } from "@/components/marca/huella-pie";

export function CargaPie({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-48 flex-col items-center justify-center gap-5 py-10"
    >
      <div aria-hidden="true" className="flex items-end gap-4 text-primary">
        {[0, 1, 2].map((paso) => (
          <HuellaPie key={paso} className="huella-paso size-9 -rotate-12" />
        ))}
      </div>
      <p className="text-lg font-bold text-muted-foreground">{texto}</p>
    </div>
  );
}
