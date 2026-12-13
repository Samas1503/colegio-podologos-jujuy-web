import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { enlacesPanel } from "@/config/navegacion";
import { apiServidor } from "@/lib/api/servidor";
import type { Estadisticas } from "@/lib/api/tipos";
import { tienePermiso } from "@/lib/auth/permisos";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_PANEL, ROLES_PROFESIONAL, tieneAlgunRol } from "@/lib/auth/roles";
import { formatearFecha } from "@/lib/formato";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { AccesosRapidos } from "@/components/tablero/accesos-rapidos";
import { EsqueletoTablero } from "@/components/tablero/esqueleto-tablero";
import { TableroEstadisticas } from "@/components/tablero/tablero-estadisticas";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Panel del Colegio",
};

/** Lugar del encabezado y los accesos rápidos mientras se lee la sesión. */
function CargandoEncabezado() {
  return (
    <ZonaCargando etiqueta="Cargando el inicio del panel…">
      <Skeleton className="h-7 w-3/4 max-w-xl rounded-lg" />
      <Skeleton className="h-6 w-1/2 max-w-md rounded-lg" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    </ZonaCargando>
  );
}

/**
 * Encabezado con el saludo y los accesos rápidos por permiso. Solo lee la sesión
 * (rápido y sin estadísticas): queda en su propio Suspense para que un error o una
 * demora de `/v1/estadisticas` nunca bloqueen la navegación.
 */
async function EncabezadoPanel() {
  const acceso = await requerirRoles(ROLES_PANEL, "/panel");
  const { sesion } = acceso;
  // La fecha de hoy sale del reloj: `connection()` fija el instante al request.
  await connection();
  const fechaHoy = formatearFecha(new Date());

  const accesos = enlacesPanel.filter(
    (enlace) =>
      enlace.href !== "/panel" && (!enlace.permiso || tienePermiso(sesion, enlace.permiso)),
  );
  const tambienProfesional = tieneAlgunRol(sesion.roles, ROLES_PROFESIONAL);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="text-lg">
          Espacio de trabajo de <span className="font-bold">{sesion.tenant.nombre}</span>.
        </p>
        {fechaHoy ? (
          <p className="text-base text-muted-foreground">
            Hoy es {fechaHoy}. Este es un resumen según los permisos de su cuenta.
          </p>
        ) : null}
      </header>

      {tambienProfesional ? (
        <p className="rounded-xl border bg-card px-4 py-3">
          Su cuenta también es de profesional matriculado:{" "}
          <Link href="/profesional" className="font-bold text-primary underline underline-offset-4">
            ir a mi espacio
          </Link>
          .
        </p>
      ) : null}

      {accesos.length > 0 ? <AccesosRapidos enlaces={accesos} /> : null}
    </div>
  );
}

/** Estadísticas del tablero: un fallo de la API deja un aviso pero no rompe el inicio. */
async function SeccionEstadisticas() {
  let estadisticas: Estadisticas | null = null;
  let error: unknown = null;
  try {
    estadisticas = await apiServidor().getEstadisticas();
  } catch (e) {
    error = e;
  }

  if (error) {
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar las estadísticas. Revise su conexión e intente de nuevo."
        volver="/panel"
      />
    );
  }
  return estadisticas ? <TableroEstadisticas estadisticas={estadisticas} /> : null;
}

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Panel del Colegio</h1>
      <Suspense fallback={<CargandoEncabezado />}>
        <EncabezadoPanel />
      </Suspense>
      <Suspense fallback={<EsqueletoTablero />}>
        <SeccionEstadisticas />
      </Suspense>
    </div>
  );
}
