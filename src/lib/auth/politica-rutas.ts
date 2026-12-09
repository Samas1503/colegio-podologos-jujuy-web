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
    nota: "Qué puede ver y editar el profesional de su propio legajo no está definido.",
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

/** Ruta interna segura para `volver`: empieza con una sola barra y no es la de ingreso. */
export function rutaDeVueltaSegura(valor: unknown, porDefecto = "/panel"): string {
  if (typeof valor !== "string" || !valor.startsWith("/") || valor.startsWith("//")) {
    return porDefecto;
  }
  if (valor.includes("\\") || /[\u0000-\u001f]/.test(valor)) return porDefecto;
  if (valor === "/ingresar" || valor.startsWith("/ingresar?")) return porDefecto;
  return valor;
}
