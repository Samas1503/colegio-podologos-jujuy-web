import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EnlaceDeZona } from "@/components/navegacion/enlace-de-zona";
import type { EnlaceNav } from "@/config/navegacion";
import { tienePermiso } from "@/lib/auth/permisos";
import { obtenerSesion } from "@/lib/auth/sesion";
import { BotonSalir } from "@/components/auth/boton-salir";
import { ContenedorBarraZona } from "@/components/navegacion/contenedor-barra-zona";
import { ETIQUETA_ROL } from "@/lib/auth/roles";

/**
 * Menú por permiso: lee la sesión (dentro de Suspense) y oculta lo que el usuario no puede usar.
 * Es solo presentación: las páginas y el backend vuelven a validar.
 */
async function EnlacesPermitidos({ enlaces }: { enlaces: readonly EnlaceNav[] }) {
  const sesion = await obtenerSesion().catch(() => null);
  const visibles = enlaces.filter((e) => !e.permiso || tienePermiso(sesion, e.permiso));
  return <Enlaces enlaces={visibles} activos />;
}

function Enlaces({ enlaces, activos }: { enlaces: readonly EnlaceNav[]; activos: boolean }) {
  const raiz = enlaces[0]?.href ?? "/";
  return (
    <ul className="flex flex-col gap-1">
      {enlaces.map((enlace) => (
        <li key={enlace.href}>
          {activos ? (
            <EnlaceDeZona href={enlace.href} etiqueta={enlace.etiqueta} raiz={raiz} />
          ) : (
            <Link
              href={enlace.href}
              className="flex min-h-12 items-center justify-between gap-2 rounded-lg border-l-4 border-transparent px-3 text-lg font-semibold text-inherit underline-offset-4 hover:bg-sidebar-accent hover:underline"
            >
              {enlace.etiqueta}
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 opacity-80" />
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

async function UsuarioDeZona() {
  const sesion = await obtenerSesion().catch(() => null);
  if (!sesion) return null;
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-sidebar-border px-3 pt-4">
      <div>
        <p className="text-sm text-sidebar-foreground/70">Sesión actual</p>
        <p className="font-bold">{sesion.tenant.nombre}</p>
        <p className="text-sm text-sidebar-foreground/80">
          {sesion.roles.map((rol) => ETIQUETA_ROL[rol]).join(", ")}
        </p>
      </div>
      <BotonSalir />
    </div>
  );
}

export function NavegacionDeZona({
  titulo,
  enlaces,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
}) {
  return (
    <ContenedorBarraZona titulo={titulo}>
      <nav aria-label={titulo} className="px-3 pb-3">
        <Suspense
          fallback={<Enlaces enlaces={enlaces.filter((e) => !e.permiso)} activos={false} />}
        >
          <EnlacesPermitidos enlaces={enlaces} />
        </Suspense>
      </nav>
      <Suspense fallback={null}>
        <UsuarioDeZona />
      </Suspense>
    </ContenedorBarraZona>
  );
}
