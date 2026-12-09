import Link from "next/link";
import {
  enlacesPublicosPrincipales,
  enlacesPublicosSecundarios,
  enlaceIngreso,
} from "@/config/navegacion";
import { SITIO } from "@/config/sitio";
import { MenuMovil } from "@/components/marca/menu-mobile";

export function EncabezadoPublico() {
  return (
    <header className="superficie-oscura bg-marca-oscura text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <Link href="/" className="text-xl font-bold leading-tight md:text-2xl">
              {SITIO.nombre}
            </Link>
            <p className="text-base font-semibold tracking-wide text-oro">{SITIO.ley}</p>
          </div>
          <nav aria-label="Navegación principal" className="hidden md:block">
            <ul className="flex flex-wrap items-center gap-1">
              {enlacesPublicosPrincipales.map((enlace) => (
                <li key={enlace.href}>
                  <Link
                    href={enlace.href}
                    className="flex min-h-12 items-center rounded-lg px-3 text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    {enlace.etiqueta}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={enlaceIngreso.href}
                  className="ml-2 flex min-h-12 items-center rounded-lg bg-oro px-4 text-lg font-bold text-verde-950"
                >
                  {enlaceIngreso.etiqueta}
                </Link>
              </li>
            </ul>
          </nav>
          <MenuMovil enlaces={enlacesPublicosPrincipales} enlaceIngreso={enlaceIngreso} />
        </div>
      </div>
      <div className="h-1 bg-oro" aria-hidden="true" />
    </header>
  );
}

export function PiePublico() {
  return (
    <footer className="superficie-oscura mt-auto bg-marca-oscura text-white">
      <div className="h-1 bg-oro" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="text-xl font-bold leading-tight">{SITIO.nombreCorto}</p>
            <p className="text-base text-verde-100">
              Organismo de regulación del ejercicio de la podología en la provincia de Jujuy.
            </p>
          </div>
          <nav aria-label="Información del Colegio">
            <ul className="flex flex-col gap-1">
              {enlacesPublicosSecundarios.map((enlace) => (
                <li key={enlace.href}>
                  <Link
                    href={enlace.href}
                    className="flex min-h-12 items-center rounded-lg px-3 text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    {enlace.etiqueta}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* TODO(contenido): datos de contacto oficiales a confirmar por el Colegio. */}
        <div className="flex flex-col gap-1 border-t border-verde-700 pt-6">
          <p className="text-lg font-bold">Contacto</p>
          <p className="text-base text-verde-100">
            Los datos de contacto se publicarán próximamente.
          </p>
        </div>
        <p className="text-base text-verde-100">
          {SITIO.nombre} · {SITIO.ley} · {SITIO.ubicacion}
        </p>
      </div>
    </footer>
  );
}
