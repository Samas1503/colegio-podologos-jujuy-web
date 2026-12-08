import { ROLES_PANEL, ROLES_PROFESIONAL, type Rol } from "@/lib/auth/roles";

export type PoliticaRuta = {
  prefijo: string;
  roles: readonly Rol[];
  nota: string;
};

export const POLITICAS_DE_RUTA = [
  {
    prefijo: "/panel",
    roles: ROLES_PANEL,
    nota: "Qué ve cada integrante de la comisión, y si finanzas queda solo para tesorería, no está definido.",
  },
  {
    prefijo: "/profesional",
    roles: ROLES_PROFESIONAL,
    nota: "Qué puede ver y editar el matriculado de su propio legajo no está definido.",
  },
] as const satisfies readonly PoliticaRuta[];

export function politicaDeRuta(pathname: string): PoliticaRuta | null {
  const sinBarraFinal =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  return (
    POLITICAS_DE_RUTA.find(
      (politica) =>
        sinBarraFinal === politica.prefijo || sinBarraFinal.startsWith(`${politica.prefijo}/`),
    ) ?? null
  );
}

export function esRutaPublica(pathname: string) {
  return politicaDeRuta(pathname) === null;
}
