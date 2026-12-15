import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HuellaPie } from "@/components/marca/huella-pie";
import { Button } from "@/components/ui/button";

/**
 * Banner de llamado a la acción con el degradado del acento principal del tema
 * (equivalente al «Don't Let Your Health Take a Backseat!» de la referencia).
 * El texto hereda el color de contraste del acento: queda legible en todos los temas.
 */
export function BannerCta() {
  return (
    <section className="py-6 md:py-10" aria-label="Llamado a verificar una credencial">
      <div className="degradado-acento-1 relative overflow-hidden rounded-[2rem] px-6 py-12 shadow-2xl shadow-verde-950/20 md:px-14 md:py-16">
        {/* Decoración: huellas del emblema y círculos del acento, todo atenuado. */}
        <HuellaPie
          aria-hidden="true"
          className="absolute -top-10 right-10 size-52 rotate-12 opacity-15 md:size-64"
        />
        <HuellaPie
          aria-hidden="true"
          className="absolute -bottom-14 left-6 size-40 -rotate-12 opacity-10 md:size-52"
        />
        <div
          aria-hidden="true"
          className="absolute -right-24 -bottom-28 size-72 rounded-full bg-white/15 blur-2xl"
        />
        <div className="relative flex max-w-2xl flex-col items-start gap-5">
          <h2 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
            Antes de atenderse, verifique la matrícula
          </h2>
          <p className="max-w-xl text-lg leading-relaxed opacity-95 md:text-xl">
            Confirme que el profesional esté habilitado para ejercer. Es un trámite gratuito,
            anónimo y tarda menos de un minuto.
          </p>
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="group mt-2 rounded-full px-7 font-bold shadow-xl transition-transform hover:-translate-y-0.5"
          >
            <Link href="/verificar">
              Verificar una credencial
              <ArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
