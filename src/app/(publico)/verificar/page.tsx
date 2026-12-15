import type { Metadata } from "next";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Verificar una matrícula",
  robots: { index: false },
};

const PASOS_ESCANEO = [
  "Abra la cámara de su teléfono, como para sacar una foto.",
  "Apunte al código QR impreso en la credencial, sin sacar la foto, hasta que aparezca un enlace en la pantalla.",
  "Toque ese enlace: se abre la verificación del Colegio con el resultado al momento.",
] as const;

/**
 * Orientación cuando falta el token del QR. No consume API: explica cómo escanear
 * la credencial con la cámara del teléfono y orienta al padrón. Todavía no hay
 * búsqueda por número de matrícula.
 */
export default function Page() {
  return (
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-1-borde/45"
      />
      <div
        aria-hidden="true"
        className="halo-acento absolute -bottom-36 -left-24 size-96 bg-acento-3-borde/40"
      />
      <div className="relative flex flex-col gap-8">
        <header className="flex max-w-prose flex-col gap-3">
          <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
            Credencial digital
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Verificar una matrícula
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            La credencial del Colegio tiene un código QR. Cualquier persona puede comprobar con el
            teléfono si esa credencial corresponde a un profesional habilitado, sin instalar ninguna
            aplicación.
          </p>
        </header>

        <div className="flex max-w-prose flex-col gap-5">
          <h2 className="text-2xl font-bold tracking-tight">Cómo escanear el código QR</h2>
          <ol className="flex flex-col gap-4">
            {PASOS_ESCANEO.map((paso, indice) => {
              const acento = CLASES_ACENTO[acentoPorIndice(indice)];
              return (
                <li key={paso} className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "cifra flex size-11 shrink-0 items-center justify-center rounded-2xl text-lg font-bold",
                      acento.suave,
                      acento.texto,
                    )}
                  >
                    {indice + 1}
                  </span>
                  <p className="pt-2 text-lg">{paso}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex max-w-prose flex-col gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Qué muestra la verificación</h2>
          <p className="text-lg leading-relaxed">
            Solo cuatro datos: el nombre completo, el número de matrícula, si la persona está
            habilitada o no habilitada y el nombre del Colegio. No muestra el legajo, la
            documentación ni ningún otro dato personal.
          </p>
          <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-acento-1-suave text-acento-1-texto">
              <QrCode aria-hidden="true" className="size-5" />
            </span>
            <p className="pt-1 text-lg">
              Si no tiene la credencial a mano, no hay problema: la verificación solo se hace
              escaneando el código QR. Por ahora no se puede consultar escribiendo el número de
              matrícula.
            </p>
          </div>
        </div>

        <div>
          <Button asChild className="w-full transition-transform hover:-translate-y-0.5 sm:w-auto">
            <Link href="/padron">Ver profesionales habilitados</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
