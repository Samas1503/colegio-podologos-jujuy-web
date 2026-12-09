import Link from "next/link";
import { CalendarDays, CircleCheck, FileText } from "lucide-react";
import type { LegajoPropio } from "@/lib/api/tipos";
import { formatearFecha } from "@/lib/formato";
import { formacionUnificada } from "@/lib/legajos/perfil";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Legajo propio en solo lectura: nombre, matrícula, habilitación, datos personales,
 * formación y la documentación que falta presentar. Sin edición en esta etapa.
 */

function Campo({ termino, valor }: { termino: string; valor: string | null | undefined }) {
  if (!valor) return null;
  return (
    <div>
      <dt className="text-base text-muted-foreground">{termino}</dt>
      <dd className="text-lg">{valor}</dd>
    </div>
  );
}

/** Las fechas de solo día se interpretan al mediodía UTC para no correrlas un día. */
function fechaDeSoloDia(valor: string | null | undefined): string | null {
  if (!valor) return null;
  const iso = valor.length === 10 ? `${valor}T12:00:00Z` : valor;
  return formatearFecha(iso);
}

export function VistaLegajoPropio({ legajo }: { legajo: LegajoPropio }) {
  const itemsFormacion = legajo.formacion ? formacionUnificada(legajo.formacion) : [];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            {legajo.fotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- la foto viene de la API con URL propia
              <img
                src={legajo.fotoUrl}
                alt={`Foto de ${legajo.nombreCompleto}`}
                className="size-16 rounded-full border border-border object-cover"
              />
            ) : null}
            <CardTitle className="text-2xl">{legajo.nombreCompleto}</CardTitle>
          </div>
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
            {legajo.fechaAltaMatricula ? (
              <div>
                <dt className="text-base text-muted-foreground">Alta en la matrícula</dt>
                <dd className="flex items-center gap-2 text-lg">
                  <CalendarDays aria-hidden="true" className="size-5 text-muted-foreground" />
                  {fechaDeSoloDia(legajo.fechaAltaMatricula)}
                </dd>
              </div>
            ) : null}
          </dl>
          {legajo.especialidades && legajo.especialidades.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-base text-muted-foreground">Especialidades</p>
              <ul className="flex flex-wrap gap-2" aria-label="Especialidades">
                {legajo.especialidades.map((especialidad) => (
                  <li key={especialidad}>
                    <Badge variant="secondary" className="text-base">
                      {especialidad}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {legajo.datosPersonales ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Mis datos personales</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              <Campo termino="DNI" valor={legajo.datosPersonales.dni} />
              <Campo
                termino="Fecha de nacimiento"
                valor={fechaDeSoloDia(legajo.datosPersonales.fechaNacimiento)}
              />
              <Campo termino="Teléfono" valor={legajo.datosPersonales.telefono} />
              <Campo termino="Correo" valor={legajo.datosPersonales.email} />
              <Campo termino="Domicilio" valor={legajo.datosPersonales.domicilio} />
            </dl>
            <p className="border-t border-border pt-3 text-base text-muted-foreground">
              Si algún dato no es correcto, avísele a secretaría.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Mi formación</CardTitle>
        </CardHeader>
        <CardContent>
          <LineaDeTiempoFormacion items={itemsFormacion} />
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
