import Link from "next/link";
import { CircleCheck, FileText } from "lucide-react";
import type { LegajoPropio } from "@/lib/api/tipos";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Legajo propio en solo lectura: nombre, matrícula, habilitación y la documentación
 * que falta presentar. Sin edición en esta etapa.
 */
export function VistaLegajoPropio({ legajo }: { legajo: LegajoPropio }) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{legajo.nombreCompleto}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <dl className="flex flex-col gap-3">
            <div>
              <dt className="text-base text-muted-foreground">Matrícula</dt>
              <dd className="cifra text-2xl font-bold">{legajo.matricula}</dd>
            </div>
            <div>
              <dt className="text-base text-muted-foreground">Estado de habilitación</dt>
              <dd className="mt-1">
                <EstadoHabilitacionInsignia estado={legajo.estadoHabilitacion} />
              </dd>
            </div>
          </dl>
          <p className="border-t border-border pt-3 text-base text-muted-foreground">
            Si algún dato no es correcto, avísele a secretaría.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <FileText aria-hidden="true" className="size-5" />
            Documentación pendiente
          </CardTitle>
        </CardHeader>
        <CardContent>
          {legajo.documentacionFaltante.length === 0 ? (
            <p className="flex items-center gap-2 text-lg text-exito">
              <CircleCheck aria-hidden="true" className="size-5" />
              No tiene documentación pendiente.
            </p>
          ) : (
            <ul className="flex list-disc flex-col gap-2 pl-6">
              {legajo.documentacionFaltante.map((tipo) => (
                <li key={tipo.codigo}>{tipo.nombre}</li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div>
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <Link href="/profesional/mi-credencial">Mi credencial</Link>
        </Button>
      </div>
    </div>
  );
}
