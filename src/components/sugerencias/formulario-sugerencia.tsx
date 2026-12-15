"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, MessageSquareWarning, Lightbulb } from "lucide-react";
import {
  enviarSugerencia,
  type ResultadoEnvioSugerencia,
} from "@/app/(profesional)/profesional/sugerencias/acciones";
import { LARGO_MINIMO_TEXTO, LARGO_MAXIMO_TEXTO } from "@/lib/sugerencias/estado";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const EXITO_SUGERENCIA =
  "Enviada. La comisión directiva la va a revisar. La respuesta llega por los canales institucionales del Colegio.";

/**
 * Envío de queja o sugerencia del profesional (H-3Q.1/H-3Q.4, RN-3Q.U4/U6):
 * dos tarjetas de tipo, texto de 10 a 5.000 con contador en vivo, aviso fijo de
 * que el nombre queda registrado y conservación del texto ante cualquier error.
 * No hay casilla de lectura: la nota de los canales institucionales es permanente.
 */
export function FormularioSugerencia() {
  const router = useRouter();
  const [tipo, setTipo] = useState<"queja" | "sugerencia" | null>(null);
  const [texto, setTexto] = useState("");
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);

  const largo = texto.trim().length;
  const listo = tipo !== null && largo >= LARGO_MINIMO_TEXTO && largo <= LARGO_MAXIMO_TEXTO;

  const enviar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!listo || enviando || !tipo) return;
    setEnviando(true);
    setErrorEnvio(null);
    const resultado: ResultadoEnvioSugerencia = await enviarSugerencia(tipo, texto.trim());
    setEnviando(false);
    if (!resultado.ok) {
      // El texto queda en el campo: nunca se pierde lo escrito por un error de red.
      setErrorEnvio(resultado.mensaje);
      return;
    }
    setExito(true);
    setTexto("");
    setTipo(null);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      {exito ? (
        <p
          role="status"
          className="flex items-start gap-3 rounded-xl border border-exito bg-exito-fondo px-4 py-4 text-lg text-exito"
        >
          <CircleCheck aria-hidden="true" className="mt-1 size-6 shrink-0" />
          {EXITO_SUGERENCIA}
        </p>
      ) : null}

      <form onSubmit={enviar} className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="text-lg font-bold">¿Qué quiere enviar?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                {
                  valor: "queja" as const,
                  titulo: "Queja",
                  descripcion: "Algo que no funcionó o le afectó en el Colegio.",
                  Icono: MessageSquareWarning,
                },
                {
                  valor: "sugerencia" as const,
                  titulo: "Sugerencia",
                  descripcion: "Una idea para mejorar el trabajo del Colegio.",
                  Icono: Lightbulb,
                },
              ] as const
            ).map(({ valor, titulo, descripcion, Icono }) => (
              <label
                key={valor}
                className={cn(
                  "flex min-h-24 cursor-pointer items-start gap-3 rounded-xl border-2 bg-card p-4 transition-colors",
                  tipo === valor ? "border-primary" : "border-border hover:border-primary/50",
                )}
              >
                <input
                  type="radio"
                  name="tipo-sugerencia"
                  value={valor}
                  checked={tipo === valor}
                  onChange={() => setTipo(valor)}
                  className="mt-1.5 size-5 shrink-0 accent-primary"
                />
                <span className="flex flex-col gap-1">
                  <span className="flex items-center gap-2 text-lg font-bold">
                    <Icono aria-hidden="true" className="size-5" />
                    {titulo}
                  </span>
                  <span className="text-base text-muted-foreground">{descripcion}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="texto-sugerencia">Escriba el texto</Label>
          <textarea
            id="texto-sugerencia"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            rows={6}
            maxLength={LARGO_MAXIMO_TEXTO}
            className="min-h-32 w-full rounded-xl border border-input bg-transparent px-3.5 py-2 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <p aria-live="polite" className="text-base text-muted-foreground">
            {largo < LARGO_MINIMO_TEXTO
              ? `Escriba al menos ${LARGO_MINIMO_TEXTO} caracteres (lleva ${largo}).`
              : `${largo} de ${LARGO_MAXIMO_TEXTO} caracteres.`}
          </p>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3">
          <p className="text-base font-bold">Tu nombre queda registrado en el envío.</p>
          <p className="text-base text-muted-foreground">
            No escribas datos de pacientes ni de terceros.
          </p>
        </div>

        {errorEnvio ? (
          <p
            role="alert"
            className="rounded-xl border border-error bg-error-fondo px-4 py-3 text-lg text-error"
          >
            {errorEnvio}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="min-h-12 w-full sm:w-auto"
          disabled={!listo || enviando}
        >
          {enviando ? "Enviando…" : "Enviar"}
        </Button>
      </form>

      <p className="text-base text-muted-foreground">
        Las respuestas llegan por los canales institucionales del Colegio.
      </p>
    </div>
  );
}
