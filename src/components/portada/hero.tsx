import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SITIO } from "@/config/sitio";

/**
 * Pieza gráfica propia: una credencial estilizada con filete oro y un seudocódigo QR,
 * dibujada solo con CSS. Es decorativa y no transmite información.
 */
function CredencialDecorativa() {
  return (
    <div aria-hidden="true" className="relative hidden select-none md:block">
      <div className="absolute -inset-10 rounded-full bg-verde-100" />
      <div className="relative w-72 rotate-3 rounded-2xl border-2 border-oro bg-marca-oscura p-5 shadow-xl lg:w-80">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-2 w-24 rounded bg-oro" />
            <div className="h-2 w-36 rounded bg-verde-300" />
            <div className="h-2 w-28 rounded bg-verde-300" />
          </div>
          <div className="grid size-16 shrink-0 grid-cols-4 gap-0.5 rounded bg-white p-1.5">
            {Array.from({ length: 16 }).map((_, indice) => (
              <div
                key={indice}
                className={indice % 3 === 0 || indice % 5 === 0 ? "bg-verde-950" : "bg-transparent"}
              />
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <div className="h-1.5 w-full rounded bg-verde-700" />
          <div className="h-1.5 w-2/3 rounded bg-verde-700" />
        </div>
        <div className="mt-5 h-1 w-full rounded bg-oro" />
      </div>
      <div className="relative mt-[-3rem] ml-16 w-56 -rotate-2 rounded-2xl border border-oro bg-card p-4 shadow-lg lg:w-64">
        <div className="flex flex-col gap-2">
          <div className="h-2 w-20 rounded bg-oro" />
          <div className="h-2 w-32 rounded bg-verde-200" />
          <div className="h-2 w-24 rounded bg-verde-200" />
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="flex flex-col items-start gap-10 overflow-x-clip py-16 md:flex-row md:items-center md:justify-between md:py-24">
      <div className="flex max-w-xl flex-col gap-6">
        <p className="text-base font-bold tracking-wide text-primary">{SITIO.ley}</p>
        <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
          {SITIO.nombre}
        </h1>
        {/* TODO(contenido): texto institucional a confirmar por el Colegio */}
        <p className="text-lg text-muted-foreground">
          El Colegio nuclea a las y los podólogos de la provincia, regula el ejercicio profesional y
          garantiza que quienes ejercen estén matriculados y habilitados.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg">
            <Link href="/verificar">Verificar una credencial</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/padron">Ver profesionales habilitados</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/ingresar">Ingresar al portal</Link>
          </Button>
        </div>
      </div>
      <CredencialDecorativa />
    </section>
  );
}
