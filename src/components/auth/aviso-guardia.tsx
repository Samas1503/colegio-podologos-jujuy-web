import { ETIQUETA_ROL, type Rol } from "@/lib/auth/roles";

export function AvisoGuardia({ roles }: { roles: readonly Rol[] }) {
  const lista = roles.map((rol) => ETIQUETA_ROL[rol]).join(", ");

  return (
    <p
      role="status"
      className="rounded-lg border border-oro bg-accent px-4 py-3 text-accent-foreground"
    >
      Esta zona va a exigir una cuenta autorizada ({lista}). Qué puede ver cada rol todavía no está
      definido, y el control no está activo. No cargue datos reales.
    </p>
  );
}
