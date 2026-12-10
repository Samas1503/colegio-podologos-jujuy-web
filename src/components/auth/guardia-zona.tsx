import type { ReactNode } from "react";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { requerirRoles } from "@/lib/auth/sesion";
import type { Rol } from "@/lib/auth/roles";

/**
 * Segunda barrera de la zona (la primera es `src/proxy.ts`). Lee la sesión: va dentro de
 * `<Suspense>`. Sin rol de la zona no renderiza `children`.
 */
export async function GuardiaZona({
  roles,
  children,
}: {
  roles: readonly Rol[];
  children: ReactNode;
}) {
  const acceso = await requerirRoles(roles);
  return acceso.estado === "permitido" ? children : <EstadoSinPermiso />;
}
