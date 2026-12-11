import { CircleCheck, CircleX, Clock, Users } from "lucide-react";
import { Card } from "@heroui/react";
import { cn } from "@/lib/utils";
import type { ResumenLegajos } from "@/lib/legajos/resumen";

type TarjetaResumen = {
  clave: keyof Pick<ResumenLegajos, "total" | "habilitado" | "no_habilitado" | "pendiente">;
  etiqueta: string;
  icono: typeof Users;
  estiloIcono: string;
};

const TARJETAS: TarjetaResumen[] = [
  {
    clave: "total",
    etiqueta: "Total",
    icono: Users,
    estiloIcono: "bg-acento-1-suave text-acento-1-texto",
  },
  {
    clave: "habilitado",
    etiqueta: "Habilitados",
    icono: CircleCheck,
    estiloIcono: "bg-exito-fondo text-exito",
  },
  {
    clave: "no_habilitado",
    etiqueta: "No habilitados",
    icono: CircleX,
    estiloIcono: "bg-error-fondo text-error",
  },
  {
    clave: "pendiente",
    etiqueta: "Pendientes de revisión",
    icono: Clock,
    estiloIcono: "bg-advertencia-fondo text-advertencia",
  },
];

/**
 * Tarjetas con los totales del registro completo (ignoran los filtros de la lista).
 * Cuando `resumen.completo` es false el número es un piso y lleva «+».
 */
export function TarjetasResumen({ resumen }: { resumen: ResumenLegajos }) {
  return (
    <section aria-label="Resumen de legajos">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {TARJETAS.map(({ clave, etiqueta, icono: Icono, estiloIcono }) => (
          <li key={clave}>
            <Card className="h-full gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <span
                className={cn("flex size-11 items-center justify-center rounded-full", estiloIcono)}
              >
                <Icono aria-hidden="true" className="size-6" />
              </span>
              <p className="cifra text-4xl font-bold">
                {resumen[clave]}
                {resumen.completo ? "" : "+"}
              </p>
              <p className="text-base text-muted-foreground">{etiqueta}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
