import { CalendarDays, GraduationCap, ScrollText, Users } from "lucide-react";
import type { TipoContenido } from "@/lib/api/tipos";
import { cn } from "@/lib/utils";

/**
 * Portadas de marca, sin fotos: degradado del acento del tema con el ícono del tipo.
 * Los acentos son los del sistema de diseño (curso→acento 1, evento→acento 2,
 * resto→acento 3): cambian con el tema elegido, y el significado va también en texto
 * en las tarjetas que las usan. La dirección del degradado sale de un hash del id,
 * así las tarjetas vecinas difieren sin aleatoriedad.
 */

const ACENTO_POR_TIPO: Record<TipoContenido, 1 | 2 | 3> = {
  curso: 1,
  evento: 2,
  autoridad: 3,
  legislacion: 3,
};

const ICONO_POR_TIPO: Record<TipoContenido, typeof GraduationCap> = {
  curso: GraduationCap,
  evento: CalendarDays,
  autoridad: Users,
  legislacion: ScrollText,
};

/** Direcciones del degradado según el hash del id, para variar tarjetas vecinas. */
const DIRECCIONES = [135, 160, 115] as const;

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
  const Icono = ICONO_POR_TIPO[tipo];
  const acento = ACENTO_POR_TIPO[tipo];
  const direccion = DIRECCIONES[hashSemilla(semilla) % DIRECCIONES.length];
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center", className)}
      style={{
        backgroundImage: `linear-gradient(${direccion}deg, var(--acento-${acento}), var(--acento-${acento}-degradado))`,
        color: `var(--acento-${acento}-contraste)`,
      }}
    >
      <Icono className="size-16 opacity-90" strokeWidth={1.5} />
    </div>
  );
}
