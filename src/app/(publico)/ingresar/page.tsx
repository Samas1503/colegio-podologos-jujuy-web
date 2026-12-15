import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CircleCheck } from "lucide-react";
import { FormularioIngreso } from "@/components/auth/formulario-ingreso";
import { cerrarSesion } from "@/lib/auth/cerrar-sesion";
import { evaluarAccesoCuenta } from "@/lib/auth/acceso-cuenta";
import { tieneAlgunRol, ROLES_PROFESIONAL } from "@/lib/auth/roles";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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

/** Estado «sin acceso» uniforme (H-0.11): no revela si el identificador existe ni muestra el legajo. */
function CuentaSinAcceso() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="text-2xl font-bold">Esta cuenta no tiene acceso</h2>
      <p className="text-lg">
        Esta cuenta no tiene acceso al sistema del Colegio. Si es profesional matriculado, avísele a
        secretaría para que revisen su legajo.
      </p>
      <form action={cerrarSesion}>
        <Button type="submit" variant="outline" className="min-h-12 w-full sm:w-auto">
          Ingresar con otra cuenta
        </Button>
      </form>
    </div>
  );
}

/** Estado «en revisión» (H-0.12): la membresía pendiente no entra a ninguna ruta de negocio. */
function CuentaEnRevision() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="text-2xl font-bold">Cuenta en revisión</h2>
      <p className="text-lg">
        Su cuenta está en revisión. Cuando secretaría la valide, va a poder ingresar.
      </p>
      <form action={cerrarSesion}>
        <Button type="submit" variant="outline" className="min-h-12 w-full sm:w-auto">
          Cerrar sesión
        </Button>
      </form>
    </div>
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

  // El estado de acceso se decide solo por `/v1/auth/me` (RN-0.18).
  const acceso = await evaluarAccesoCuenta();

  if (acceso.estado === "validada" && acceso.sesion.roles.length > 0) {
    // Con sesión validada y roles, el ingreso termina en la zona propia o en `volver`.
    const porDefecto = tieneAlgunRol(acceso.sesion.roles, ROLES_PROFESIONAL)
      ? "/profesional"
      : "/panel";
    redirect(rutaDeVueltaSegura(volver, porDefecto));
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-muted-foreground">
        Ingrese con su usuario, DNI o correo y la contraseña que le entregó el Colegio.
      </p>

      {salida ? (
        <p
          role="status"
          className="flex items-center gap-3 rounded-xl border border-exito bg-exito-fondo px-4 py-3 text-exito"
        >
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
          Cerró la sesión.
        </p>
      ) : null}

      {acceso.estado === "sin-acceso" ? (
        <CuentaSinAcceso />
      ) : acceso.estado === "en-revision" ? (
        <CuentaEnRevision />
      ) : acceso.estado === "validada" ? (
        // Validada pero sin roles: misma cara de «sin acceso», sin revelar nada más.
        <CuentaSinAcceso />
      ) : (
        <>
          <FormularioIngreso volver={volver} />
          <p className="text-base text-muted-foreground">
            ¿Terminó la carrera de podología y quiere ejercer en Jujuy?{" "}
            <Link
              href="/matricularme"
              className="font-bold text-primary underline underline-offset-4"
            >
              Inicie su solicitud de matriculación
            </Link>
            .
          </p>
        </>
      )}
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
