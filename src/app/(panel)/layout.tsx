import { Suspense } from "react";
import { CargandoZona } from "@/components/auth/cargando-zona";
import { GuardiaZona } from "@/components/auth/guardia-zona";
import { NavegacionDeZona } from "@/components/navegacion/navegacion-de-zona";
import { enlacesPanel } from "@/config/navegacion";
import { ROLES_PANEL } from "@/lib/auth/roles";

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:px-6">
      <NavegacionDeZona titulo="Panel del Colegio" enlaces={enlacesPanel} />
      <main id="contenido" className="flex min-w-0 flex-1 flex-col gap-6">
        <Suspense fallback={<CargandoZona />}>
          <GuardiaZona roles={ROLES_PANEL}>{children}</GuardiaZona>
        </Suspense>
      </main>
    </div>
  );
}
