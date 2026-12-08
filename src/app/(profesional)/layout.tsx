import { AvisoGuardia } from "@/components/auth/aviso-guardia";
import { NavegacionDeZona } from "@/components/navegacion/navegacion-de-zona";
import { enlacesProfesional } from "@/config/navegacion";
import { ROLES_PROFESIONAL } from "@/lib/auth/roles";

export default function LayoutProfesional({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <NavegacionDeZona titulo="Espacio del profesional" enlaces={enlacesProfesional} />
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <AvisoGuardia roles={ROLES_PROFESIONAL} />
        <main id="contenido">{children}</main>
      </div>
    </div>
  );
}
