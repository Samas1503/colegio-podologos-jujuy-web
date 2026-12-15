import type { Metadata } from "next";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  INTRODUCCION_VERIFICACION,
  PASOS_VERIFICACION,
  REFERENCIA_PADRON,
  RENGLON_LEY,
} from "@/lib/verificacion/aviso-publico";

export const metadata: Metadata = {
  title: "Verificar una matrícula",
  robots: { index: false },
};

/**
 * Orientación cuando falta el token del QR. No consume API: explica cómo escanear
 * la credencial con la cámara del teléfono y orienta al padrón. Todavía no hay
 * búsqueda por número de matrícula.
 */
export default function Page() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="max-w-prose flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-balance">Verificar una matrícula</h1>
        <p>
          La credencial del Colegio tiene un código QR. Cualquier persona puede comprobar con el
          teléfono si esa credencial corresponde a un profesional habilitado, sin instalar ninguna
          aplicación.
        </p>
        <h2 className="text-xl font-bold">Cómo verificar una credencial</h2>
        <p>{INTRODUCCION_VERIFICACION}</p>
        <ol className="flex list-decimal flex-col gap-3 pl-6">
          {PASOS_VERIFICACION.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ol>
        <h2 className="text-xl font-bold">Qué muestra la verificación</h2>
        <p>
          Solo cuatro datos: el nombre completo, el número de matrícula, si la persona está
          habilitada o no habilitada y el nombre del Colegio. No muestra el legajo, la documentación
          ni ningún otro dato personal.
        </p>
        <p className="text-base text-muted-foreground">{RENGLON_LEY}</p>
        <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
          <QrCode aria-hidden="true" className="mt-1 size-6 shrink-0 text-primary" />
          <p>
            {REFERENCIA_PADRON}{" "}
            <Link href="/padron" className="font-bold text-primary underline underline-offset-4">
              Ir al padrón público
            </Link>
            .
          </p>
        </div>
      </div>
      <div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/padron">Ver profesionales habilitados</Link>
        </Button>
      </div>
    </div>
  );
}
