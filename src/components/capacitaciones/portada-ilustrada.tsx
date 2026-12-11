import { CalendarDays, GraduationCap } from "lucide-react";
import type { TipoContenido } from "@/lib/api/tipos";
import { cn } from "@/lib/utils";

/**
 * Portadas de marca, sin fotos: degradados institucionales con el ícono del tipo.
 * La variante sale de un hash del id, así las tarjetas vecinas difieren sin aleatoriedad.
 */
const VARIANTES = [
  "from-verde-800 via-verde-700 to-verde-600",
  "from-verde-700 via-verde-600 to-verde-500",
  "from-verde-800 via-verde-700 to-oro-600",
] as const;

function hashSemilla(semilla: string) {
  let h = 0;
  for (const c of semilla) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function PortadaIlustrada({
  tipo,
  semilla,
  className,
}: {
  tipo: TipoContenido;
  semilla: string;
  className?: string;
}) {
  const Icono = tipo === "evento" ? CalendarDays : GraduationCap;
  const variante = VARIANTES[hashSemilla(semilla) % VARIANTES.length];
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex items-center justify-center bg-gradient-to-br text-white/90",
        variante,
        className,
      )}
    >
      <Icono className="size-16 opacity-90" strokeWidth={1.5} />
    </div>
  );
}
