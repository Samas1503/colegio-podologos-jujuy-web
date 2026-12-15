import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

/**
 * Encabezado estándar de las secciones de la portada: rótulo en versalitas (eyebrow)
 * en el acento del tema, título grande y una bajada opcional. `centrado` replica el
 * ritmo de la referencia (secciones con título centrado).
 */
export function EncabezadoSeccion({
  rotulo,
  titulo,
  descripcion,
  acento = 1,
  centrado = false,
}: {
  rotulo: string;
  titulo: string;
  descripcion?: string;
  acento?: NumeroAcento;
  centrado?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-3",
        centrado && "mx-auto items-center text-center",
      )}
    >
      <p
        className={cn("text-sm font-bold tracking-[0.22em] uppercase", CLASES_ACENTO[acento].texto)}
      >
        {rotulo}
      </p>
      <h2 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">{titulo}</h2>
      {descripcion ? (
        <p className="text-lg leading-relaxed text-muted-foreground">{descripcion}</p>
      ) : null}
    </div>
  );
}
