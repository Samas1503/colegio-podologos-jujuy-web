import type { ContenidoPublico } from "@/lib/api/tipos";
import { cn } from "@/lib/utils";
import { PortadaIlustrada } from "./portada-ilustrada";

/**
 * Portada de una actividad pública: la foto subida en el panel cuando
 * `contenido.portadaUrl` viene no-nulo, servida por el proxy de mismo origen
 * `/api/publico/contenidos/[id]/portada` (nunca la `portadaUrl` directa: apunta al
 * host del backend). Si no hay foto, la portada ilustrada de marca.
 * La imagen es decorativa (`alt` vacío): el título y las insignias van en texto.
 */
export function PortadaCapacitacion({
  contenido,
  className,
}: {
  contenido: Pick<ContenidoPublico, "id" | "tipo" | "portadaUrl">;
  className?: string;
}) {
  if (contenido.portadaUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- la sirve el proxy BFF tal cual
      <img
        src={`/api/publico/contenidos/${contenido.id}/portada`}
        alt=""
        loading="lazy"
        className={cn("object-cover", className)}
      />
    );
  }
  return <PortadaIlustrada tipo={contenido.tipo} semilla={contenido.id} className={className} />;
}
