import Link from "next/link";
import { enlacesPublicosPrincipales, enlaceIngreso } from "@/config/navegacion";
import { SITIO } from "@/config/sitio";
import { MenuMovil } from "@/components/marca/menu-mobile";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { cn } from "@/lib/utils";

/**
 * Fila de navegación pública en la clave clara de la portada: insignia y nombre
 * a la izquierda, enlaces en píldoras con texto oscuro, el ingreso al portal
 * como píldora verde y el menú móvil en variante clara. La comparten el hero
 * de la portada (dentro de la tarjeta) y el encabezado flotante del resto del
 * sitio público, para que nunca diverjan.
 */
export function NavPublica({ className }: { className?: string }) {
  return (
    <div className={cn("flex w-full items-center justify-between gap-4", className)}>
      <Link
        href="/"
        className="flex items-center gap-3 self-start"
        aria-label={`Colegio de Podólogos ${SITIO.ley}`}
      >
        <ImagenLogo archivo="insignia" prioridad className="size-11 shrink-0 md:size-13" />
        <span className="hidden flex-col sm:flex">
          <span className="text-base leading-tight font-bold whitespace-nowrap md:text-lg">
            Colegio de Podólogos
          </span>{" "}
          <span className="text-sm font-semibold tracking-wide text-muted-foreground">
            {SITIO.ley}
          </span>
        </span>
      </Link>
      <nav aria-label="Navegación principal" className="hidden xl:block">
        <ul className="flex flex-wrap items-center gap-1">
          {enlacesPublicosPrincipales.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                className="flex min-h-11 items-center rounded-full px-4 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {enlace.etiqueta}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={enlaceIngreso.href}
              className="ml-1 flex min-h-11 items-center rounded-full bg-primary px-5 text-base font-bold text-primary-foreground shadow-md shadow-verde-900/20 transition-transform hover:-translate-y-0.5"
            >
              {enlaceIngreso.etiqueta}
            </Link>
          </li>
        </ul>
      </nav>
      <div className="xl:hidden">
        <MenuMovil enlaces={enlacesPublicosPrincipales} enlaceIngreso={enlaceIngreso} />
      </div>
    </div>
  );
}
