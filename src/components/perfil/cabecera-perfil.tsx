import { Cake, CalendarCheck, House, IdCard, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { DatosPersonales, EstadoHabilitacion } from "@/lib/api/tipos";
import { formatearFecha } from "@/lib/formato";
import { AvatarProfesional } from "@/components/legajos/avatar-profesional";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { Badge } from "@/components/ui/badge";

/**
 * Cabecera de perfil del profesional (ficha de legajo, «Mi legajo» y perfil
 * público): avatar grande con aro de marca, nombre, estado de habilitación,
 * matrícula, especialidades e íconos de datos. Los datos personales y los
 * botones de contacto solo se renderizan cuando `datosPrivados` está presente;
 * la vista pública nunca los recibe.
 */

/** Las fechas de solo día se interpretan al mediodía UTC para no correrlas un día. */
function fechaDeSoloDia(valor: string | null | undefined): string | null {
  if (!valor) return null;
  const iso = valor.length === 10 ? `${valor}T12:00:00Z` : valor;
  return formatearFecha(iso);
}

function FilaDato({
  icono: Icono,
  termino,
  children,
}: {
  icono: typeof MapPin;
  termino: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <Icono aria-hidden="true" className="mt-1 size-5 shrink-0 text-acento-1-texto" />
      <div className="min-w-0">
        <p className="text-base text-muted-foreground">{termino}</p>
        <div className="text-lg wrap-break-word">{children}</div>
      </div>
    </li>
  );
}

function EnlaceCircular({
  href,
  etiqueta,
  descripcion,
  icono: Icono,
}: {
  href: string;
  etiqueta: string;
  descripcion: string;
  icono: typeof Phone;
}) {
  return (
    <a
      href={href}
      aria-label={descripcion}
      className="group flex w-16 flex-col items-center gap-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors group-hover:bg-primary/85">
        <Icono aria-hidden="true" className="size-5" />
      </span>
      <span className="text-sm font-bold">{etiqueta}</span>
    </a>
  );
}

export type DatosPrivadosPerfil = {
  /** Rótulo del bloque: «Datos personales» (ficha) o «Mis datos personales» (propio). */
  etiqueta: string;
  /** Aviso de uso interno; solo para la ficha de secretaría/presidencia. */
  aviso?: string | null;
  /** Nota informativa bajo los datos; p. ej. «avísele a secretaría». */
  nota?: string | null;
  /** Botones circulares de contacto (tel/mailto); solo en la ficha. */
  contacto?: boolean;
  datos: DatosPersonales;
};

export function CabeceraPerfil({
  nombreCompleto,
  fotoUrl,
  estadoHabilitacion,
  matricula,
  tituloProfesional,
  fechaAltaMatricula,
  lugarAtencion,
  especialidades = [],
  datosPrivados,
  acciones,
  nivelTitulo = 1,
}: {
  nombreCompleto: string;
  fotoUrl?: string | null;
  estadoHabilitacion: EstadoHabilitacion;
  matricula: string;
  tituloProfesional?: string | null;
  fechaAltaMatricula?: string | null;
  lugarAtencion?: string | null;
  especialidades?: string[];
  datosPrivados?: DatosPrivadosPerfil | null;
  acciones?: React.ReactNode;
  nivelTitulo?: 1 | 2;
}) {
  const Titulo = nivelTitulo === 1 ? "h1" : "h2";
  const datos = datosPrivados?.datos ?? null;
  const mostrarContacto = datosPrivados?.contacto && datos != null;

  return (
    <header className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
        {/* Avatar: lg en mobile, xl desde sm. El aro es marca suave. */}
        <div className="shrink-0">
          <span className="inline-flex rounded-full ring-4 ring-acento-1-borde sm:hidden">
            <AvatarProfesional nombre={nombreCompleto} fotoUrl={fotoUrl} tamano="lg" />
          </span>
          <span className="hidden rounded-full ring-8 ring-acento-1-borde sm:inline-flex">
            <AvatarProfesional nombre={nombreCompleto} fotoUrl={fotoUrl} tamano="xl" />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <Titulo className="text-3xl font-bold tracking-tight text-balance">
                {nombreCompleto}
              </Titulo>
              <div className="flex flex-wrap items-center gap-2">
                <EstadoHabilitacionInsignia estado={estadoHabilitacion} />
                <Badge variant="secondary" className="cifra min-h-8 px-3 text-base font-bold">
                  {matricula}
                </Badge>
              </div>
              {tituloProfesional ? (
                <p className="text-lg text-muted-foreground">{tituloProfesional}</p>
              ) : null}
            </div>
            {acciones ? <div className="flex flex-wrap items-start gap-2">{acciones}</div> : null}
          </div>

          {fechaAltaMatricula || lugarAtencion ? (
            <ul aria-label="Información del perfil" className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {fechaAltaMatricula ? (
                <FilaDato icono={CalendarCheck} termino="Alta en la matrícula">
                  <time dateTime={fechaAltaMatricula}>{fechaDeSoloDia(fechaAltaMatricula)}</time>
                </FilaDato>
              ) : null}
              {lugarAtencion ? (
                <FilaDato icono={MapPin} termino="Lugar de atención">
                  {lugarAtencion}
                </FilaDato>
              ) : null}
            </ul>
          ) : null}

          {especialidades.length > 0 ? (
            <ul className="flex flex-wrap gap-2" aria-label="Especialidades">
              {especialidades.map((especialidad) => (
                <li key={especialidad}>
                  <Badge
                    variant="secondary"
                    className="min-h-8 border-acento-1-borde bg-acento-1-suave px-3 text-base text-acento-1-texto"
                  >
                    {especialidad}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : null}

          {datos && datosPrivados ? (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <p className="flex items-center gap-2 text-base font-bold text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-5" />
                {datosPrivados.etiqueta}
              </p>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                <FilaDato icono={IdCard} termino="DNI">
                  <span className="cifra">{datos.dni ?? "Sin dato"}</span>
                </FilaDato>
                <FilaDato icono={Cake} termino="Fecha de nacimiento">
                  {datos.fechaNacimiento ? (
                    <time dateTime={datos.fechaNacimiento}>
                      {fechaDeSoloDia(datos.fechaNacimiento)}
                    </time>
                  ) : (
                    "Sin dato"
                  )}
                </FilaDato>
                <FilaDato icono={Mail} termino="Correo">
                  {datos.email ? (
                    <a
                      href={`mailto:${datos.email}`}
                      className="-my-2 inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4"
                    >
                      {datos.email}
                    </a>
                  ) : (
                    "Sin dato"
                  )}
                </FilaDato>
                <FilaDato icono={Phone} termino="Teléfono">
                  {datos.telefono ? (
                    <a
                      href={`tel:${datos.telefono}`}
                      className="-my-2 inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4"
                    >
                      {datos.telefono}
                    </a>
                  ) : (
                    "Sin dato"
                  )}
                </FilaDato>
                <FilaDato icono={House} termino="Domicilio">
                  {datos.domicilio ?? "Sin dato"}
                </FilaDato>
              </ul>
              {datosPrivados.aviso ? (
                <p className="rounded-xl border border-advertencia/40 bg-advertencia-fondo p-3 text-base text-advertencia">
                  {datosPrivados.aviso}
                </p>
              ) : null}
              {datosPrivados.nota ? (
                <p className="text-base text-muted-foreground">{datosPrivados.nota}</p>
              ) : null}
              {mostrarContacto && (datos.telefono || datos.email) ? (
                <ul className="flex gap-4 pt-1" aria-label="Contacto">
                  {datos.telefono ? (
                    <li>
                      <EnlaceCircular
                        href={`tel:${datos.telefono}`}
                        etiqueta="Llamar"
                        descripcion={`Llamar a ${nombreCompleto}`}
                        icono={Phone}
                      />
                    </li>
                  ) : null}
                  {datos.email ? (
                    <li>
                      <EnlaceCircular
                        href={`mailto:${datos.email}`}
                        etiqueta="Escribir"
                        descripcion={`Escribir a ${nombreCompleto}`}
                        icono={Mail}
                      />
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
