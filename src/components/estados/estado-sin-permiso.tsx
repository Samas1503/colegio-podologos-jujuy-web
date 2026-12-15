import { ShieldAlert } from "lucide-react";
import { EstadoVacio } from "@/components/estados/estado-vacio";

export const MENSAJE_SIN_PERMISO =
  "No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.";

export function EstadoSinPermiso({ mensaje = MENSAJE_SIN_PERMISO }: { mensaje?: string }) {
  return (
    <div role="alert">
      <EstadoVacio
        titulo="Sin permiso"
        descripcion={mensaje}
        icono={<ShieldAlert aria-hidden="true" />}
        acento={4}
      />
    </div>
  );
}
