import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { perfilPublico } from "@/lib/api/publico-servidor";
import { claseDeError } from "@/lib/api/errores";
import { aPerfilPublico, formacionUnificada } from "@/lib/legajos/perfil";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { InsigniasConfianza } from "@/components/formacion/insignias-confianza";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Perfil profesional",
  // P-33/P-37: el portal público no se indexa hasta cerrar la decisión de publicación.
  robots: { index: false, follow: false },
};

/**
 * Perfil público del profesional. Solo muestra los campos públicos elegidos campo por
 * campo en `aPerfilPublico`: nunca DNI, fecha de nacimiento ni contacto, aunque la API
 * los devolviera. Un profesional no habilitado no tiene perfil público (la API da 404).
 */
export default function Page(props: PageProps<"/profesionales/[profesionalId]">) {
  return (
    <Suspense fallback={<EsqueletoPerfil />}>
      <Contenido params={props.params} />
    </Suspense>
  );
}

function EsqueletoPerfil() {
  return (
    <ZonaCargando etiqueta="Cargando el perfil profesional…">
      <div className="flex items-center gap-4 py-8">
        <Skeleton className="size-20 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-5 w-32" />
        </div>
      </div>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-40 w-full" />
    </ZonaCargando>
  );
}

function NoEncontrado() {
  return (
    <div className="py-8">
      <EstadoVacio
        titulo="Perfil no disponible"
        descripcion="No encontramos ese profesional en el padrón público."
        accion={
          <Button asChild>
            <Link href="/padron">Consultar el padrón de profesionales</Link>
          </Button>
        }
      />
    </div>
  );
}

function iniciales(nombreCompleto: string): string {
  return nombreCompleto
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

async function Contenido({
  params,
}: {
  params: PageProps<"/profesionales/[profesionalId]">["params"];
}) {
  const { profesionalId } = await params;

  let respuesta: unknown;
  try {
    respuesta = await perfilPublico(profesionalId);
  } catch (error) {
    if (claseDeError(error) === "no-encontrado") return <NoEncontrado />;
    return (
      <div className="py-8">
        <EstadoPorError error={error} textoError="No pudimos cargar el perfil profesional." />
      </div>
    );
  }

  // Selección explícita: de acá en adelante solo existen los campos públicos.
  const perfil = aPerfilPublico(respuesta);
  if (!perfil) return <NoEncontrado />;

  const items = formacionUnificada(perfil.formacion);
  const conRespaldo = items.filter((item) => item.respaldoDocumental).length;

  return (
    <article className="flex flex-col gap-8 py-8">
      <header className="flex flex-col gap-5">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          {perfil.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- la URL la define el legajo; el ancho es fijo.
            <img
              src={perfil.fotoUrl}
              alt={`Foto de ${perfil.nombreCompleto}`}
              className="size-20 rounded-full border border-border object-cover"
              width={80}
              height={80}
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-oro bg-primary text-2xl font-bold text-primary-foreground"
            >
              {iniciales(perfil.nombreCompleto)}
            </span>
          )}
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold text-balance">{perfil.nombreCompleto}</h1>
            <p className="text-lg text-muted-foreground">
              Matrícula <span className="cifra font-bold text-foreground">{perfil.matricula}</span>
            </p>
          </div>
        </div>
        <InsigniasConfianza
          estadoHabilitacion={perfil.estadoHabilitacion}
          cantidadConRespaldo={conRespaldo}
        />
        {perfil.especialidades.length > 0 ? (
          <ul aria-label="Especialidades" className="flex flex-wrap gap-2">
            {perfil.especialidades.map((especialidad) => (
              <li
                key={especialidad}
                className="rounded-full border border-border bg-secondary px-3 py-1 text-base text-secondary-foreground"
              >
                {especialidad}
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <section aria-labelledby="titulo-formacion" className="flex flex-col gap-4">
        <h2 id="titulo-formacion" className="text-2xl font-bold">
          Formación
        </h2>
        <LineaDeTiempoFormacion items={items} />
      </section>

      <p className="border-t border-border pt-4 text-base text-muted-foreground">
        La habilitación se informa según los registros del Colegio a la fecha de consulta.
      </p>
    </article>
  );
}
