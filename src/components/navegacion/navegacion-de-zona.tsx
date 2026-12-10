import { Suspense } from "react";
import type { EnlaceNav } from "@/config/navegacion";
import { tienePermiso } from "@/lib/auth/permisos";
import { obtenerSesion } from "@/lib/auth/sesion";
import { ETIQUETA_ROL } from "@/lib/auth/roles";
import { BarraLateral } from "@/components/navegacion/barra-lateral";
import { MenuBarra, MenuBarraActivo, type SeccionMenu } from "@/components/navegacion/menu-barra";
import { UsuarioBarra } from "@/components/navegacion/usuario-barra";

function secciones(
  enlaces: readonly EnlaceNav[],
  otros: readonly EnlaceNav[],
): readonly SeccionMenu[] {
  return [
    { titulo: "Menú", enlaces },
    { titulo: "Otros", enlaces: otros },
  ];
}

/**
 * Menú por permiso: lee la sesión (dentro de Suspense) y oculta lo que el usuario no puede usar.
 * Es solo presentación: las páginas y el backend vuelven a validar.
 * El fallback muestra los enlaces sin permiso con `ruta={null}` (sin `usePathname`, que
 * suspendería en rutas dinámicas con `cacheComponents`).
 */
async function MenuPermitido({
  titulo,
  enlaces,
  otros,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
  otros: readonly EnlaceNav[];
}) {
  const sesion = await obtenerSesion().catch(() => null);
  const visibles = enlaces.filter((e) => !e.permiso || tienePermiso(sesion, e.permiso));
  return <MenuBarraActivo titulo={titulo} secciones={secciones(visibles, otros)} />;
}

async function UsuarioDeZona() {
  const sesion = await obtenerSesion().catch(() => null);
  if (!sesion) return null;
  return (
    <UsuarioBarra
      roles={sesion.roles.map((rol) => ETIQUETA_ROL[rol])}
      institucion={sesion.tenant.nombre}
    />
  );
}

/** Barra lateral de la zona privada: riel oscuro fijo en escritorio, Drawer en móvil. */
export function NavegacionDeZona({
  titulo,
  enlaces,
  otros,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
  otros: readonly EnlaceNav[];
}) {
  const menu = (
    <Suspense
      fallback={
        <MenuBarra
          titulo={titulo}
          secciones={secciones(
            enlaces.filter((e) => !e.permiso),
            otros,
          )}
          ruta={null}
        />
      }
    >
      <MenuPermitido titulo={titulo} enlaces={enlaces} otros={otros} />
    </Suspense>
  );
  const usuario = (
    <Suspense
      fallback={<div aria-hidden="true" className="h-16 animate-pulse rounded-2xl bg-white/8" />}
    >
      <UsuarioDeZona />
    </Suspense>
  );
  return <BarraLateral titulo={titulo} menu={menu} usuario={usuario} />;
}
