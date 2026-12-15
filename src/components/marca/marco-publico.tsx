import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { enlacesPublicosSecundarios } from "@/config/navegacion";
import { SITIO } from "@/config/sitio";
import { NavPublica } from "@/components/marca/nav-publica";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { SelectorTema } from "@/components/tema/selector-tema";

export function EncabezadoPublico() {
  return (
    <header className="relative z-40 px-3 pt-3 md:px-5 md:pt-4">
      {/*
       * Barra flotante clara, espejo del pie oscuro: la misma navegación de la
       * portada sobre una píldora de vidrio con margen, en vez de la banda
       * oscura al ras.
       */}
      <div className="flex items-center rounded-full border border-border/70 bg-card/90 py-2 pr-2 pl-4 shadow-lg shadow-verde-950/10 backdrop-blur-md md:py-2.5 md:pr-2.5 md:pl-5">
        <NavPublica />
      </div>
    </header>
  );
}

/**
 * Pie público como la contraparte oscura del hero de la portada: una tarjeta
 * flotante oscura con margen (no la banda al ras anterior), con halos suaves,
 * el logo horizontal blanco, la navegación secundaria en píldoras, el contacto
 * oficial con íconos en chip y el filete de oro como acento interior.
 */
export function PiePublico() {
  return (
    <footer className="mt-auto px-3 pb-3 md:px-5 md:pb-5">
      <div className="superficie-oscura relative overflow-hidden rounded-[2rem] bg-marca-oscura text-white shadow-2xl shadow-verde-950/40 md:rounded-[2.5rem]">
        {/* Halos suaves, como los del hero pero en clave oscura. */}
        <div
          aria-hidden="true"
          className="halo-acento absolute -top-40 -right-24 size-96 bg-oro/20"
        />
        <div
          aria-hidden="true"
          className="halo-acento absolute -bottom-40 -left-24 size-96 bg-verde-600/50"
        />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 p-6 md:p-10">
          <div className="grid items-start gap-8 md:grid-cols-[1.15fr_.85fr]">
            <div className="flex flex-col gap-4">
              <ImagenLogo
                archivo="logo-horizontal-blanco"
                className="h-auto w-full max-w-xs self-start sm:h-24 sm:w-auto sm:max-w-none"
              />
              <p className="max-w-md text-base text-verde-100">
                Organismo de regulación del ejercicio de la podología en la provincia de Jujuy.
              </p>
              {/* El filete de oro como acento interior, en reemplazo de la franja al ras. */}
              <div aria-hidden="true" className="h-1 w-28 rounded-full bg-oro" />
            </div>
            <nav aria-label="Información del Colegio" className="md:justify-self-end">
              <p className="px-4 text-sm font-bold tracking-[0.22em] text-oro-300 uppercase">
                El sitio
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {enlacesPublicosSecundarios.map((enlace) => (
                  <li key={enlace.href}>
                    <Link
                      href={enlace.href}
                      className="flex min-h-12 items-center rounded-full px-4 text-lg font-semibold text-verde-100 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {enlace.etiqueta}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/15 pt-6">
            <p className="text-sm font-bold tracking-[0.22em] text-oro-300 uppercase">Contacto</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <li>
                <a
                  href={`tel:+54${SITIO.contacto.telefono.replaceAll(" ", "")}`}
                  className="flex min-h-13 items-center gap-3 rounded-full border border-white/12 bg-white/5 py-1.5 pr-5 pl-1.5 transition-colors hover:bg-white/10"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-oro/15 text-oro">
                    <Phone aria-hidden="true" className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs font-bold tracking-wider text-verde-200 uppercase">
                      Teléfono
                    </span>
                    <span className="text-lg leading-tight font-bold">
                      {SITIO.contacto.telefono}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITIO.contacto.email}`}
                  className="flex min-h-13 items-center gap-3 rounded-full border border-white/12 bg-white/5 py-1.5 pr-5 pl-1.5 transition-colors hover:bg-white/10"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-oro/15 text-oro">
                    <Mail aria-hidden="true" className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs font-bold tracking-wider text-verde-200 uppercase">
                      Correo
                    </span>
                    <span className="text-lg leading-tight font-bold break-all">
                      {SITIO.contacto.email}
                    </span>
                  </span>
                </a>
              </li>
              <li className="flex min-h-13 items-center gap-3 rounded-full border border-white/12 bg-white/5 py-1.5 pr-5 pl-1.5 sm:col-span-2 lg:col-span-1">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-oro/15 text-oro">
                  <MapPin aria-hidden="true" className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-bold tracking-wider text-verde-200 uppercase">
                    Sede
                  </span>
                  <span className="text-base leading-snug text-white">
                    {SITIO.contacto.direccion}
                  </span>
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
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
      </div>
    </footer>
  );
}
