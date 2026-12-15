import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Info } from "lucide-react";
import { enlacesProfesional } from "@/config/navegacion";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_PANEL, ROLES_PROFESIONAL, tieneAlgunRol } from "@/lib/auth/roles";
import { ICONO_NAV_POR_DEFECTO, ICONOS_NAV } from "@/components/navegacion/iconos-navegacion";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mi espacio",
};

function CargandoProfesional() {
  return (
    <ZonaCargando etiqueta="Cargando las secciones de su espacio…">
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </ZonaCargando>
  );
}

async function ContenidoProfesional() {
  const acceso = await requerirRoles(ROLES_PROFESIONAL, "/profesional");
  const { sesion } = acceso;

  const secciones = enlacesProfesional.filter((enlace) => enlace.href !== "/profesional");
  const tambienPanel = tieneAlgunRol(sesion.roles, ROLES_PANEL);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg">
        Su espacio en <span className="font-bold">{sesion.tenant.nombre}</span>. Elija una tarea
        para continuar.
      </p>

      {sesion.profesionalId === null ? (
        <p
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-advertencia bg-advertencia-fondo px-4 py-3 text-advertencia"
        >
          <Info aria-hidden="true" className="mt-1 size-5 shrink-0" />
          Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.
        </p>
      ) : null}

      {tambienPanel ? (
        <p className="rounded-2xl border bg-card px-4 py-3 shadow-sm">
          Su cuenta también tiene tareas en el Colegio:{" "}
          <Link href="/panel" className="font-bold text-primary underline underline-offset-4">
            ir al panel
          </Link>
          .
        </p>
      ) : null}

      <nav aria-label="Secciones de su espacio">
        <ul className="grid gap-4 sm:grid-cols-2">
          {secciones.map((enlace, indice) => {
            const Icono = enlace.icono ? ICONOS_NAV[enlace.icono] : ICONO_NAV_POR_DEFECTO;
            const acento = CLASES_ACENTO[acentoPorIndice(indice)];
            return (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="flex min-h-12 items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-colors outline-none hover:border-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                      acento.suave,
                      acento.texto,
                    )}
                  >
                    <Icono className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-lg font-bold text-primary">{enlace.etiqueta}</span>
                    <span className="text-base text-muted-foreground">{enlace.descripcion}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className={cn("size-5 shrink-0", acento.texto)} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Mi espacio</h1>
      <Suspense fallback={<CargandoProfesional />}>
        <ContenidoProfesional />
      </Suspense>
    </div>
  );
}
