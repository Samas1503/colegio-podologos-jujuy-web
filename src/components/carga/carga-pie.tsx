import { HuellaPie } from "@/components/marca/huella-pie";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

export function CargaPie({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-48 flex-col items-center justify-center gap-5 py-10"
    >
      {/* Las huellas rotan los tres primeros acentos del tema, como una serie. */}
      <div aria-hidden="true" className="flex items-end gap-4">
        {[0, 1, 2].map((paso) => (
          <HuellaPie
            key={paso}
            className={cn(
              "huella-paso size-9 -rotate-12",
              CLASES_ACENTO[acentoPorIndice(paso)].texto,
            )}
          />
        ))}
      </div>
      <p className="text-lg font-bold text-muted-foreground">{texto}</p>
    </div>
  );
}
