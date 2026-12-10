import Link from "next/link";
import { FileStack, GraduationCap, ListChecks, QrCode } from "lucide-react";
import { Card } from "@heroui/react";
import { enlacesPublicosSecundarios } from "@/config/navegacion";

const FUNCIONES = [
  {
    icono: FileStack,
    titulo: "Matrícula y legajos",
    texto: "Lleva el registro de profesionales matriculados y la documentación de cada legajo.",
  },
  {
    icono: QrCode,
    titulo: "Verificación de credenciales",
    texto: "Cada credencial tiene un código QR que permite confirmar su validez al instante.",
  },
  {
    icono: ListChecks,
    titulo: "Padrón público",
    texto: "Publica el padrón de profesionales habilitados para ejercer en la provincia.",
  },
  {
    icono: GraduationCap,
    titulo: "Capacitación",
    texto: "Organiza cursos y actividades de formación continua para los matriculados.",
  },
] as const;

export function Funciones() {
  return (
    <section className="border-t border-border py-16 md:py-24">
      <div className="flex flex-col gap-8">
        <h2 className="text-balance text-3xl font-bold tracking-tight">Qué hace el Colegio</h2>
        {/* TODO(contenido): texto institucional a confirmar por el Colegio */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FUNCIONES.map((funcion) => (
            <li key={funcion.titulo}>
              <Card className="animacion-entrada h-full rounded-3xl border-verde-200 bg-white/85 shadow-lg shadow-verde-950/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-verde-950/10">
                <Card.Header>
                  <div className="mb-3 flex size-13 items-center justify-center rounded-2xl bg-linear-to-br from-verde-100 to-oro-100 text-primary">
                    <funcion.icono className="size-6" aria-hidden="true" />
                  </div>
                  <Card.Title className="text-xl">{funcion.titulo}</Card.Title>
                  <Card.Description className="text-base text-muted-foreground">
                    {funcion.texto}
                  </Card.Description>
                </Card.Header>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PASOS = [
  {
    titulo: "Escanee el código QR",
    texto: "Apunte la cámara del teléfono al código QR de la credencial del profesional.",
  },
  {
    titulo: "Abra el enlace de verificación",
    texto: "El código lleva a una página de este sitio que consulta el registro del Colegio.",
  },
  {
    titulo: "Lea el resultado",
    texto:
      "La verificación muestra solo cuatro datos: nombre del profesional, número de matrícula, si está habilitado para ejercer y el nombre del Colegio. Ningún otro dato personal se publica.",
  },
] as const;

export function PasosVerificacion() {
  return (
    <section className="border-t border-border py-16 md:py-24">
      <div className="flex flex-col gap-8">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-balance text-3xl font-bold tracking-tight">
            Cómo verificar una credencial
          </h2>
          <p className="text-lg text-muted-foreground">
            Antes de atenderse, puede confirmar que el profesional esté habilitado. Es gratis y no
            hace falta ingresar al portal.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {PASOS.map((paso, indice) => (
            <li key={paso.titulo} className="flex flex-col gap-3 rounded-2xl bg-verde-50 p-6">
              <span
                aria-hidden="true"
                className="cifra flex size-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground"
              >
                {indice + 1}
              </span>
              <p className="text-xl font-bold">{paso.titulo}</p>
              <p className="text-base text-muted-foreground">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AccesosRapidos() {
  return (
    <section className="border-t border-border py-16 md:py-24">
      <div className="flex flex-col gap-8">
        <h2 className="text-balance text-3xl font-bold tracking-tight">Más sobre el Colegio</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {enlacesPublicosSecundarios.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                className="group flex h-full min-h-12 flex-col gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <span className="text-xl font-bold text-primary underline-offset-4 group-hover:underline">
                  {enlace.etiqueta}
                </span>
                <span className="text-base text-muted-foreground">{enlace.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
