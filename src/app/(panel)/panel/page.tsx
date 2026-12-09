import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { enlacesPanel } from "@/config/navegacion";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_PANEL, ROLES_PROFESIONAL, tieneAlgunRol } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Panel del Colegio",
};

function CargandoPanel() {
  return (
    <ZonaCargando etiqueta="Cargando las secciones del panel…">
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </ZonaCargando>
  );
}

async function ContenidoPanel() {
  const acceso = await requerirRoles(ROLES_PANEL, "/panel");
  const { sesion } = acceso;

  const secciones = enlacesPanel.filter((enlace) => enlace.href !== "/panel");
  const tambienProfesional = tieneAlgunRol(sesion.roles, ROLES_PROFESIONAL);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg">
        Espacio de trabajo de <span className="font-bold">{sesion.tenant.nombre}</span>. Elija una
        tarea para continuar.
      </p>

      {tambienProfesional ? (
        <p className="rounded-xl border bg-card px-4 py-3">
          Su cuenta también es de profesional matriculado:{" "}
          <Link href="/profesional" className="font-bold text-primary underline underline-offset-4">
            ir a mi espacio
          </Link>
          .
        </p>
      ) : null}

      <nav aria-label="Secciones del panel">
        <ul className="grid gap-4 sm:grid-cols-2">
          {secciones.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                className="flex min-h-12 flex-col gap-2 rounded-xl border bg-card px-5 py-4 transition-colors outline-none hover:border-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex items-center justify-between gap-2 text-lg font-bold text-primary">
                  {enlace.etiqueta}
                  <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
                </span>
                <span className="text-base text-muted-foreground">{enlace.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Panel del Colegio</h1>
      <Suspense fallback={<CargandoPanel />}>
        <ContenidoPanel />
      </Suspense>
    </div>
  );
}
