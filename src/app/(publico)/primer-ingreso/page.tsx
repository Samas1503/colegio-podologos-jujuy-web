import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FlujoPrimerIngreso } from "@/components/auth/flujo-primer-ingreso";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { obtenerSesion } from "@/lib/auth/sesion";

export const metadata: Metadata = {
  title: "Primer ingreso",
  robots: { index: false },
};

function CargandoPrimerIngreso() {
  return (
    <ZonaCargando etiqueta="Preparando la contraseña inicial…">
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-14 w-full rounded-full" />
      <Skeleton className="h-14 w-full rounded-full" />
    </ZonaCargando>
  );
}

async function ContenidoPrimerIngreso({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parametros = await searchParams;
  const volver = typeof parametros.volver === "string" ? parametros.volver : "";

  // Sin sesión no hay contraseña inicial que resolver: primero el ingreso.
  const sesion = await obtenerSesion().catch(() => null);
  if (!sesion) redirect("/ingresar");

  return <FlujoPrimerIngreso volver={volver} />;
}

export default function Page(props: PageProps<"/primer-ingreso">) {
  return (
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-1-borde/45"
      />
      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
            Contraseña inicial
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Su primer ingreso
          </h1>
        </header>
        <Suspense fallback={<CargandoPrimerIngreso />}>
          <ContenidoPrimerIngreso searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
