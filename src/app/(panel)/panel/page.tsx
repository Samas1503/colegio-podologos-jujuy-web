import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { Estadisticas, PanelResumen } from "@/lib/api/tipos";
import { requerirPermiso, requerirRoles } from "@/lib/auth/sesion";
import { ROLES_PANEL, ROLES_PROFESIONAL, tieneAlgunRol } from "@/lib/auth/roles";
import { formatearFecha } from "@/lib/formato";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { EsqueletoTablero } from "@/components/tablero/esqueleto-tablero";
import { TableroEstadisticas } from "@/components/tablero/tablero-estadisticas";
import { PanelOperativo } from "@/components/panel/panel-operativo";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Panel del Colegio",
};

/** Lugar del encabezado mientras se lee la sesión. */
function CargandoEncabezado() {
  return (
    <ZonaCargando etiqueta="Cargando el inicio del panel…">
      <div className="flex items-end justify-between gap-6">
        <div className="flex w-full max-w-xl flex-col gap-2">
          <Skeleton className="h-7 w-3/4 rounded-lg" />
          <Skeleton className="h-6 w-1/2 rounded-lg" />
        </div>
        <Skeleton className="h-10 w-48 rounded-full" />
      </div>
    </ZonaCargando>
  );
}

/**
 * Encabezado con el saludo y la fecha de hoy. Solo lee la sesión
 * (rápido y sin estadísticas): queda en su propio Suspense para que un error o una
 * demora de `/v1/estadisticas` nunca bloqueen la navegación.
 */
async function EncabezadoPanel() {
  const acceso = await requerirRoles(ROLES_PANEL, "/panel");
  const { sesion } = acceso;
  // La fecha de hoy sale del reloj: `connection()` fija el instante al request.
  await connection();
  const fechaHoy = formatearFecha(new Date());

  const tambienProfesional = tieneAlgunRol(sesion.roles, ROLES_PROFESIONAL);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <p className="text-lg">
            Espacio de trabajo de <span className="font-bold">{sesion.tenant.nombre}</span>.
          </p>
          <p className="text-base text-muted-foreground">
            Este es un resumen según los permisos de su cuenta.
          </p>
        </div>
        {fechaHoy ? (
          <p className="rounded-full border bg-card px-4 py-2 text-base font-bold whitespace-nowrap shadow-sm">
            {fechaHoy}
          </p>
        ) : null}
      </header>

      {tambienProfesional ? (
        <p className="rounded-2xl border bg-card px-4 py-3 shadow-sm">
          Su cuenta también es de profesional matriculado:{" "}
          <Link href="/profesional" className="font-bold text-primary underline underline-offset-4">
            ir a mi espacio
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

/**
 * Vista operativa de presidencia y secretaría (H-1.27): conteos, documentación y
 * actividad reciente. Sin `panel.leer` la sección simplemente no está (RN: ni sección
 * vacía ni «sin permiso» embarrado). Un fallo de la API muestra error con reintento,
 * nunca un cero que pueda leerse como dato real (RN-1.25).
 */
async function SeccionPanelOperativo() {
  const acceso = await requerirPermiso("panel.leer", "/panel");
  if (acceso.estado !== "permitido") return null;

  let resumen: PanelResumen | null = null;
  let error: unknown = null;
  try {
    resumen = await apiServidor().getPanelResumen();
  } catch (e) {
    error = e;
  }

  if (error) {
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar el resumen operativo. Revise su conexión e intente de nuevo."
        volver="/panel"
      />
    );
  }
  if (!resumen) return null;
  await connection();
  return <PanelOperativo resumen={resumen} ahora={new Date()} />;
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
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Panel del Colegio</h1>
      <Suspense fallback={<CargandoEncabezado />}>
        <EncabezadoPanel />
      </Suspense>
      <Suspense fallback={<EsqueletoTablero />}>
        <SeccionPanelOperativo />
      </Suspense>
      <Suspense fallback={<EsqueletoTablero />}>
        <SeccionEstadisticas />
      </Suspense>
    </div>
  );
}
