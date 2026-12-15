import Link from "next/link";
import {
  enlacesPublicosPrincipales,
  enlacesPublicosSecundarios,
  enlaceIngreso,
} from "@/config/navegacion";
import { SITIO } from "@/config/sitio";
import { MenuMovil } from "@/components/marca/menu-mobile";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { SelectorTema } from "@/components/tema/selector-tema";

export function EncabezadoPublico() {
  return (
    <header className="superficie-oscura bg-marca-oscura text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex items-center gap-3 self-start">
            <ImagenLogo archivo="insignia" prioridad className="size-12 shrink-0 md:size-14" />
            <span className="flex flex-col">
              <span className="text-lg leading-tight font-bold md:text-xl">{SITIO.nombre}</span>
              <span className="text-base font-semibold tracking-wide text-oro">{SITIO.ley}</span>
            </span>
          </Link>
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
            <ImagenLogo
              archivo="logo-horizontal-blanco"
              className="h-auto w-full max-w-xs self-start sm:h-24 sm:w-auto sm:max-w-none"
            />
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
        <div className="flex flex-col gap-1 border-t border-verde-700 pt-6">
          <p className="text-lg font-bold">Contacto</p>
          <ul className="flex flex-col">
            <li>
              <a
                href={`tel:+54${SITIO.contacto.telefono.replaceAll(" ", "")}`}
                className="flex min-h-12 items-center rounded-lg text-lg font-semibold underline-offset-4 hover:underline"
              >
                {SITIO.contacto.telefono}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITIO.contacto.email}`}
                className="flex min-h-12 items-center break-all rounded-lg text-lg font-semibold underline-offset-4 hover:underline"
              >
                {SITIO.contacto.email}
              </a>
            </li>
            <li className="flex min-h-12 items-center text-base text-verde-100">
              {SITIO.contacto.direccion}
            </li>
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-base text-verde-100">
              {SITIO.nombre} · {SITIO.ley} · {SITIO.ubicacion}
            </p>
            <p className="text-base text-verde-100">
              Ente regulador provincial de la profesión. No es una escuela.
            </p>
          </div>
          <SelectorTema variante="pie" />
        </div>
      </div>
    </footer>
  );
}
