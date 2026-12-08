import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SITIO } from "@/config/sitio";

export const metadata: Metadata = {
  title: "Inicio",
};

export default function Page() {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-base font-bold text-primary">{SITIO.ley}</p>
        <h1 className="text-4xl font-bold tracking-tight">{SITIO.nombre}</h1>
        <p>
          Sitio en preparación. Desde acá se va a consultar quién está habilitado para ejercer,
          verificar una credencial y, más adelante, reservar un turno.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Button asChild>
          <Link href="/padron">Ver profesionales habilitados</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/verificar">Verificar una matrícula</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/reservar">Reservar un turno</Link>
        </Button>
      </div>
      <p className="text-base text-muted-foreground">
        Las pantallas todavía no consultan datos. El padrón, los turnos y los legajos se conectan
        cuando esté el contrato de la API.
      </p>
    </article>
  );
}
