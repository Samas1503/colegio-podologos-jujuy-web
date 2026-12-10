import { Suspense } from "react";
import { CargandoZona } from "@/components/auth/cargando-zona";
import { GuardiaZona } from "@/components/auth/guardia-zona";
import { NavegacionDeZona } from "@/components/navegacion/navegacion-de-zona";
import { enlacesOtrosPanel, enlacesPanel } from "@/config/navegacion";
import { ROLES_PANEL } from "@/lib/auth/roles";

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <NavegacionDeZona
        titulo="Panel del Colegio"
        enlaces={enlacesPanel}
        otros={enlacesOtrosPanel}
      />
      <main id="contenido" className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Suspense fallback={<CargandoZona />}>
            <GuardiaZona roles={ROLES_PANEL}>{children}</GuardiaZona>
          </Suspense>
        </div>
      </main>
    </div>
  );
}
