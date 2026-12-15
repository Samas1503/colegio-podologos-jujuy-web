import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularioPrimerIngreso } from "@/components/auth/formulario-primer-ingreso";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { obtenerSesion } from "@/lib/auth/sesion";
import { zonaPorDefecto } from "@/lib/auth/zona";

export const metadata: Metadata = {
  title: "Primer ingreso",
  robots: { index: false },
};

function CargandoPrimerIngreso() {
  return (
    <ZonaCargando etiqueta="Preparando su primer ingreso…">
      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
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

  // Sin sesión no hay primer ingreso que resolver. Si la marca ya se resolvió
  // (mantener, cambiar o cuenta sin contraseña propia) la pantalla no corresponde.
  const sesion = await obtenerSesion().catch(() => null);
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeOfrecerCambio) redirect(zonaPorDefecto(sesion));

  return <FormularioPrimerIngreso volver={volver} />;
}

export default function Page(props: PageProps<"/primer-ingreso">) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-bold">Su primer ingreso</h1>
      <Suspense fallback={<CargandoPrimerIngreso />}>
        <ContenidoPrimerIngreso searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
