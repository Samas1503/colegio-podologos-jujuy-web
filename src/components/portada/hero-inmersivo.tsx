import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, ScanLine, ShieldCheck } from "lucide-react";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { MenuMovil } from "@/components/marca/menu-mobile";
import { PieGirando } from "@/components/portada/pie-girando";
import { TarjetasVidrioCifras } from "@/components/portada/tarjetas-vidrio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { enlacesPublicosPrincipales, enlaceIngreso } from "@/config/navegacion";
import { SITIO } from "@/config/sitio";

/**
 * Hero de la portada siguiendo la referencia visual aprobada por el responsable
 * (landing «Holo» de Dribbble) en su versión de tema claro: una tarjeta clara
 * inmensa con la navegación dentro, titular descomunal, el pie 3D girando y
 * tarjetas de vidrio con cifras reales flotando sobre él.
 */

function NavHero() {
  return (
    <div className="relative z-20 flex items-center justify-between gap-4">
      <Link
        href="/"
        className="flex items-center gap-3 self-start"
        aria-label="Colegio de Podólogos Ley 5784/13"
      >
        <ImagenLogo archivo="insignia" prioridad className="size-11 shrink-0 md:size-13" />
        <span className="hidden flex-col sm:flex">
          <span className="text-base leading-tight font-bold md:text-lg">Colegio de Podólogos</span>{" "}
          <span className="text-sm font-semibold tracking-wide text-muted-foreground">
            {SITIO.ley}
          </span>
        </span>
      </Link>
      <nav aria-label="Navegación principal" className="hidden md:block">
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
      <div className="md:hidden">
        <MenuMovil enlaces={enlacesPublicosPrincipales} enlaceIngreso={enlaceIngreso} claro />
      </div>
    </div>
  );
}

function EsqueletoCifras() {
  return (
    <>
      <Skeleton className="absolute top-6 right-4 h-20 w-52 rounded-2xl md:top-10" />
      <Skeleton className="absolute bottom-8 left-2 h-20 w-52 rounded-2xl md:bottom-14" />
    </>
  );
}

export function HeroInmersivo() {
  return (
    <section className="px-3 pt-3 md:px-5 md:pt-5">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-white/85 shadow-2xl shadow-verde-950/8 md:rounded-[2.5rem]">
        {/* degradados decorativos de tema, como el halo de la referencia */}
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-24 size-96 rounded-full bg-acento-1-borde/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-36 -left-24 size-96 rounded-full bg-acento-3-borde/40 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 p-5 md:gap-5 md:p-8 lg:px-10">
          <NavHero />

          <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_.92fr]">
            {/* columna de texto */}
            <div className="animacion-entrada flex max-w-2xl flex-col gap-5 md:gap-6">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-white/90 px-4 py-2 text-sm font-bold shadow-sm md:text-base">
                <span className="rounded-full bg-acento-1-suave px-2.5 py-0.5 text-xs font-bold text-acento-1-texto">
                  Nueva
                </span>
                Credencial digital con código QR
                <ScanLine className="size-4 text-muted-foreground" aria-hidden="true" />
              </p>
              <h1 className="texto-degradado text-balance text-[clamp(2.8rem,6.2vw,5.2rem)] leading-[1.0] font-bold tracking-tight">
                {SITIO.nombre}
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                Verifique credenciales, consulte el padrón de profesionales habilitados y acceda a
                las actividades del organismo que regula el ejercicio de la podología en Jujuy.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="group min-h-13 rounded-full px-7 text-lg shadow-lg shadow-verde-900/20 transition-transform hover:-translate-y-0.5"
                >
                  <Link href="/verificar">
                    Verificar una credencial
                    <ArrowRight className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="min-h-13 rounded-full border-2 px-7 text-lg transition-transform hover:-translate-y-0.5"
                >
                  <Link href="/padron">Ver profesionales habilitados</Link>
                </Button>
              </div>
              <div className="mt-1 flex items-center gap-4 md:mt-2">
                <span className="flex size-13 items-center justify-center rounded-2xl bg-acento-1 text-acento-1-contraste shadow-md">
                  <BadgeCheck className="size-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="cifra text-2xl font-bold tracking-tight md:text-3xl">Gratuita</p>
                  <p className="text-base text-muted-foreground">
                    la verificación no pide cuenta ni datos
                  </p>
                </div>
              </div>
            </div>

            {/* columna del pie 3D con tarjetas de vidrio */}
            <div className="relative min-h-80 md:min-h-100 lg:min-h-118">
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 42%, color-mix(in oklab, var(--acento-1) 14%, transparent) 0%, transparent 62%)",
                }}
              />
              <PieGirando />
              <div
                aria-hidden="true"
                className="absolute top-[64%] left-1/2 h-9 w-1/2 -translate-x-1/2 rounded-[50%] bg-verde-950/14 blur-lg"
              />
              <Suspense fallback={<EsqueletoCifras />}>
                <TarjetasVidrioCifras />
              </Suspense>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="hidden items-center gap-2 text-base font-semibold text-muted-foreground sm:flex">
              <ShieldCheck className="size-5 text-acento-1-texto" aria-hidden="true" />
              Organismo regulador · {SITIO.ubicacion}
            </span>
            <p className="ml-auto flex items-center gap-2 text-base font-semibold text-muted-foreground">
              Deslice para ver más
              <span aria-hidden="true" className="animate-bounce">
                ↓
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
