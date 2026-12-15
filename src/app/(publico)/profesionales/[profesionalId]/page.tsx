import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { perfilPublico } from "@/lib/api/publico-servidor";
import { claseDeError } from "@/lib/api/errores";
import { aPerfilPublico, formacionUnificada, tituloPrincipal } from "@/lib/legajos/perfil";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { InsigniasConfianza } from "@/components/formacion/insignias-confianza";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { CabeceraPerfil } from "@/components/perfil/cabecera-perfil";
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
 * los devolviera. La foto solo aparece si el contrato público la devuelve (`fotoUrl`);
 * no se consulta el proxy autenticado de archivos. Un profesional no habilitado no
 * tiene perfil público (la API da 404).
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
      <div className="tarjeta-flotante flex flex-col gap-4 p-5 sm:flex-row sm:gap-6 sm:p-6">
        <Skeleton className="size-16 shrink-0 rounded-full sm:size-32" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-9 w-64 max-w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-44 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-48" />
        </div>
      </div>
      <Skeleton className="h-8 w-56 rounded-full" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-40" />
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    </ZonaCargando>
  );
}

function NoEncontrado() {
  return (
    <div className="tarjeta-flotante p-5 md:p-8">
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
      <div className="tarjeta-flotante p-5 md:p-8">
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
    <article className="tarjeta-flotante flex flex-col gap-8 p-5 md:p-8">
      {/* Cabecera de perfil pública: sin datos privados, contacto ni acciones. */}
      <CabeceraPerfil
        nombreCompleto={perfil.nombreCompleto}
        fotoUrl={perfil.fotoUrl}
        estadoHabilitacion={perfil.estadoHabilitacion}
        matricula={perfil.matricula}
        tituloProfesional={tituloPrincipal(perfil.formacion)}
        especialidades={perfil.especialidades}
      />

      <InsigniasConfianza
        estadoHabilitacion={perfil.estadoHabilitacion}
        cantidadConRespaldo={conRespaldo}
      />

      <section aria-labelledby="titulo-formacion" className="flex flex-col gap-4">
        <h2 id="titulo-formacion" className="text-2xl font-bold tracking-tight">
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
