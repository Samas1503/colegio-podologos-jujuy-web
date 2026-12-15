import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, Info } from "lucide-react";
import { entornoServidor } from "@/config/entorno-servidor";
import { FormularioIngreso } from "@/components/auth/formulario-ingreso";
import { FormularioIngresoContrasena } from "@/components/auth/formulario-ingreso-contrasena";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { obtenerSesion } from "@/lib/auth/sesion";
import { tieneAlgunRol, ROLES_PROFESIONAL } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Ingresar",
  robots: { index: false },
};

function CargandoIngreso() {
  return (
    <ZonaCargando etiqueta="Preparando el ingreso…">
      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-lg" />
    </ZonaCargando>
  );
}

async function ContenidoIngreso({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parametros = await searchParams;
  const volver = typeof parametros.volver === "string" ? parametros.volver : "";
  const salida = parametros.salida === "1";

  // Si ya hay sesión, no hace falta ingresar de nuevo. Un error de la API se trata
  // como «sin sesión»: el ingreso sigue disponible.
  const sesion = await obtenerSesion().catch(() => null);

  // El proveedor `dev` sirve en desarrollo y también en el sandbox desplegado de la demo:
  // ahí el backend protege el ingreso con una clave compartida y el formulario la pide.
  const entorno = entornoServidor();
  const esDev = entorno.proveedorAuth === "dev";

  return (
    <div className="flex flex-col gap-6">
      {salida ? (
        <p
          role="status"
          className="flex items-center gap-3 rounded-xl border border-exito bg-exito-fondo px-4 py-3 text-exito"
        >
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
          Cerró la sesión.
        </p>
      ) : null}

      {sesion ? (
        <p className="rounded-xl border bg-card px-4 py-3">
          Ya ingresó al portal.{" "}
          <Link
            href={tieneAlgunRol(sesion.roles, ROLES_PROFESIONAL) ? "/profesional" : "/panel"}
            className="font-bold text-primary underline underline-offset-4"
          >
            Ir a su espacio
          </Link>
          .
        </p>
      ) : null}

      <FormularioIngresoContrasena volver={volver} />

      {esDev ? (
        <>
          <div aria-hidden="true" className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-base text-muted-foreground">o</span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <p
            role="note"
            className="flex items-start gap-3 rounded-xl border border-advertencia bg-advertencia-fondo px-4 py-3 text-advertencia"
          >
            <Info aria-hidden="true" className="mt-1 size-5 shrink-0" />
            {entorno.esProduccion
              ? "Entorno de demostración: usuarios y datos ficticios. No ingrese datos reales."
              : "Modo desarrollo: usuarios ficticios del backend local. No ingrese datos reales."}
          </p>
          <FormularioIngreso volver={volver} pedirClave={entorno.esProduccion} />
        </>
      ) : null}
    </div>
  );
}

export default function Page(props: PageProps<"/ingresar">) {
  return (
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-1-borde/45"
      />
      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
            Acceso al portal
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Ingresar al portal
          </h1>
        </header>
        <Suspense fallback={<CargandoIngreso />}>
          <ContenidoIngreso searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
