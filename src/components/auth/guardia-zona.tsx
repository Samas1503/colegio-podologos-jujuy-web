import type { ReactNode } from "react";
import { BotonSalir } from "@/components/auth/boton-salir";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { requerirRoles } from "@/lib/auth/sesion";
import { ETIQUETA_ROL, type Rol } from "@/lib/auth/roles";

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
  const { sesion } = acceso;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-3 print:hidden sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base">
          <span className="font-bold">{sesion.tenant.nombre}</span>
          <span className="text-muted-foreground">
            {" · "}
            {sesion.roles.map((rol) => ETIQUETA_ROL[rol]).join(", ") || "sin rol asignado"}
          </span>
        </p>
        <BotonSalir />
      </div>
      {acceso.estado === "permitido" ? children : <EstadoSinPermiso />}
    </div>
  );
}
