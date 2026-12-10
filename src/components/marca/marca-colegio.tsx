import { cn } from "@/lib/utils";
import { HuellaPie } from "@/components/marca/huella-pie";

/** Marca del Colegio para superficies oscuras: huella dorada en un cuadrado redondeado. */
export function MarcaColegio({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-oro ring-1 ring-oro/50",
        className,
      )}
    >
      <HuellaPie className="size-6 -rotate-12" />
    </span>
  );
}
