import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, ScanLine, ShieldCheck } from "lucide-react";
import { HuellaPie } from "@/components/marca/huella-pie";
import { Button } from "@/components/ui/button";
import { SITIO } from "@/config/sitio";
import { EsqueletoEstadisticas, FranjaEstadisticas } from "./franja-estadisticas";

function CredencialViva() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto hidden h-104 w-full max-w-md select-none md:block"
    >
      <div className="absolute inset-8 rounded-full bg-acento-1-borde/60 blur-3xl" />
      <div className="flotar absolute top-6 left-4 w-72 rounded-3xl border border-oro/70 bg-marca-oscura p-5 text-white shadow-2xl shadow-verde-950/25 [--rotacion:-5deg]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-verde-200">Colegio de Podólogos</p>
            <p className="mt-4 text-2xl font-bold">Credencial digital</p>
            <p className="cifra mt-2 text-oro">MP-0001</p>
          </div>
          <div className="grid size-18 grid-cols-5 gap-0.5 rounded-xl bg-white p-2">
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                className={i % 2 === 0 || i % 7 === 0 ? "bg-verde-950" : "bg-transparent"}
              />
            ))}
          </div>
        </div>
        <div className="mt-7 h-1.5 rounded-full bg-oro" />
      </div>
      <div className="animacion-entrada tarjeta-vidrio absolute right-0 bottom-16 w-56 rounded-3xl p-4 [animation-delay:.22s]">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <BadgeCheck className="size-6" />
          </span>
          <div>
            <p className="font-bold">Habilitación</p>
            <p className="text-sm text-muted-foreground">Verificación en línea</p>
          </div>
        </div>
      </div>
      <div className="animacion-entrada degradado-acento-2 absolute bottom-4 left-8 flex items-center gap-3 rounded-full px-4 py-3 shadow-xl [animation-delay:.38s]">
        <ScanLine className="size-5" />
        <span className="text-base font-bold">Escanee. Confirme. Atiéndase.</span>
      </div>
      <HuellaPie className="absolute -top-2 right-8 size-20 rotate-12 text-acento-3/75" />
    </div>
  );
}

/**
 * Hero de la portada con la franja de cifras superpuesta al borde inferior
 * (margen negativo, como en la referencia). Las cifras van en Suspense porque
 * salen de la API: si tarda, el resto del hero ya queda pintado.
 */
export function Hero() {
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-acento-1-suave via-white to-acento-3-suave px-5 pt-14 pb-28 shadow-inner md:px-10 md:pt-20 md:pb-36">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-72 rounded-full bg-acento-3-borde/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-28 -left-20 size-80 rounded-full bg-acento-1-borde/50 blur-3xl"
        />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="animacion-entrada flex max-w-2xl flex-col gap-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-verde-200 bg-white/80 px-4 py-2 text-base font-bold text-primary shadow-sm">
              <ShieldCheck className="size-5" />
              {SITIO.ley}
            </p>
            <h1 className="texto-degradado text-balance text-5xl font-bold tracking-tight md:text-7xl">
              {SITIO.nombre}
            </h1>
            <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">
              Verifique credenciales, consulte el padrón de profesionales habilitados y acceda a las
              actividades del organismo que regula el ejercicio de la podología en Jujuy.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                asChild
                size="lg"
                className="group rounded-full px-6 shadow-lg shadow-verde-900/20 transition-transform hover:-translate-y-0.5"
              >
                <Link href="/verificar">
                  Verificar una credencial
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-2 px-6 transition-transform hover:-translate-y-0.5"
              >
                <Link href="/padron">Ver profesionales habilitados</Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="rounded-full px-6 transition-transform hover:-translate-y-0.5"
              >
                <Link href="/ingresar">Ingresar al portal</Link>
              </Button>
            </div>
          </div>
          <CredencialViva />
        </div>
      </section>
      {/* La franja se superpone al borde inferior del hero (margen negativo). */}
      <div className="relative z-10 -mt-20 px-1 sm:px-4 md:-mt-24">
        <Suspense fallback={<EsqueletoEstadisticas />}>
          <FranjaEstadisticas />
        </Suspense>
      </div>
    </>
  );
}
