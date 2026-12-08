import Link from "next/link";
import { ListaDeEnlaces } from "@/components/navegacion/lista-de-enlaces";
import { enlacesPublicosPrincipales, enlacesPublicosSecundarios } from "@/config/navegacion";
import { SITIO } from "@/config/sitio";

export function EncabezadoPublico() {
  return (
    <header className="bg-marca-oscura text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5">
        <div className="flex flex-col gap-1">
          <p className="text-base font-bold tracking-wide text-oro">{SITIO.ley}</p>
          <Link href="/" className="text-2xl font-bold leading-tight">
            {SITIO.nombre}
          </Link>
        </div>
        <ListaDeEnlaces
          enlaces={enlacesPublicosPrincipales}
          etiqueta="Acciones principales"
          orientacion="horizontal"
        />
      </div>
      <div className="h-1 bg-oro" aria-hidden="true" />
    </header>
  );
}

export function PiePublico() {
  return (
    <footer className="mt-auto bg-marca-oscura text-white">
      <div className="h-1 bg-oro" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
        <ListaDeEnlaces enlaces={enlacesPublicosSecundarios} etiqueta="Información del Colegio" />
        <p className="text-base">
          {SITIO.nombre} · {SITIO.ley} · {SITIO.ubicacion}
        </p>
      </div>
    </footer>
  );
}
