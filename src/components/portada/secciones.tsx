import Link from "next/link";
import {
  ArrowRight,
  FileStack,
  GraduationCap,
  Landmark,
  ListChecks,
  QrCode,
  Users,
} from "lucide-react";
import { EncabezadoSeccion } from "@/components/portada/encabezado-seccion";
import { HuellaPie } from "@/components/marca/huella-pie";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { enlacesPublicosSecundarios } from "@/config/navegacion";
import { URL_REQUISITOS_PDF } from "@/config/requisitos-matriculacion";
import { SITIO } from "@/config/sitio";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";
import {
  INTRODUCCION_VERIFICACION,
  PASOS_VERIFICACION,
  RENGLON_LEY,
} from "@/lib/verificacion/aviso-publico";
import { cn } from "@/lib/utils";

/**
 * «El Colegio»: presentación institucional corta (la referencia «About Us»).
 * Composición con la marca oficial a la derecha, sin fotos de personas.
 */
export function ElColegio() {
  return (
    <section className="py-16 md:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5">
          <EncabezadoSeccion
            rotulo="El Colegio"
            titulo="El organismo que regula el ejercicio de la podología en Jujuy"
            acento={1}
          />
          <p className="text-lg leading-relaxed text-muted-foreground">
            El {SITIO.nombre} es el ente regulador provincial de la profesión. No es una escuela
            ni una institución educativa: no dicta la carrera de podología ni otorga títulos de
            grado.
          </p>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Fue creado en el marco de la {SITIO.ley}. Lleva el registro y la habilitación de los
            profesionales matriculados, publica el padrón público y organiza actividades de
            formación continua.
          </p>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Su credencial digital permite a cualquier persona confirmar, antes de atenderse, que el
            profesional está habilitado para ejercer.
          </p>
          <Link
            href="/autoridades"
            className="group inline-flex min-h-12 w-fit items-center gap-2 text-lg font-semibold text-primary underline-offset-4 hover:underline"
          >
            Conozca a las autoridades
            <ArrowRight
              aria-hidden="true"
              className="size-5 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
        {/* Composición de marca: el logo oficial sobre el suave del acento del tema. */}
        <div className="animacion-entrada relative mx-auto w-full max-w-md [animation-delay:.15s]">
          <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-[2rem] border border-border/60 bg-acento-1-suave/70 px-8 py-10 shadow-xl shadow-verde-950/10">
            <div
              aria-hidden="true"
              className="absolute -top-10 -right-10 size-44 rounded-full bg-acento-2-borde/60 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-12 -left-10 size-48 rounded-full bg-acento-3-borde/60 blur-3xl"
            />
            <HuellaPie
              aria-hidden="true"
              className="absolute top-6 right-6 size-16 rotate-12 text-acento-2/50"
            />
            <ImagenLogo
              archivo="logo-vertical-color"
              className="relative h-auto w-44 drop-shadow-lg md:w-52"
            />
            <div className="relative flex flex-wrap items-center justify-center gap-2">
              <span className="degradado-acento-1 rounded-full px-4 py-1.5 text-sm font-bold">
                {SITIO.ley}
              </span>
              <span className="rounded-full border border-border bg-card px-4 py-1.5 text-sm font-bold text-foreground shadow-sm">
                {SITIO.ubicacion}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FUNCIONES = [
  {
    icono: FileStack,
    titulo: "Matrícula y legajos",
    texto: "Lleva el registro de profesionales matriculados y la documentación de cada legajo.",
    href: URL_REQUISITOS_PDF,
    archivo: true,
  },
  {
    icono: QrCode,
    titulo: "Verificación de credenciales",
    texto: "Cada credencial tiene un código QR que permite confirmar su validez al instante.",
    href: "/verificar",
  },
  {
    icono: ListChecks,
    titulo: "Padrón público",
    texto: "Publica el padrón de profesionales habilitados para ejercer en la provincia.",
    href: "/padron",
  },
  {
    icono: GraduationCap,
    titulo: "Capacitación",
    texto: "Organiza cursos y actividades de formación continua para los matriculados.",
    href: "/cursos",
  },
  {
    icono: Users,
    titulo: "Autoridades",
    texto: "Comisión directiva y autoridades del organismo, con sus cargos.",
    href: "/autoridades",
  },
  {
    icono: Landmark,
    titulo: "Legislación",
    texto: `Normas que ordenan el ejercicio de la profesión, incluida la ${SITIO.ley}.`,
    href: "/legislacion",
  },
] as const;

/**
 * «Qué hace el Colegio»: grilla de seis tarjetas con acentos rotativos
 * (equivalente a la grilla de departamentos de la referencia, 3 × 2).
 * Cada tarjeta enlaza a la sección del sitio donde se ve la función en acción.
 */
export function Funciones() {
  return (
    <section className="py-16 md:py-24">
      <div className="flex flex-col gap-10">
        <EncabezadoSeccion
          rotulo="Funciones"
          titulo="Qué hace el Colegio"
          descripcion="Las tareas del organismo y dónde verlas en este sitio."
          acento={2}
          centrado
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map((funcion, indice) => {
            const acento = CLASES_ACENTO[acentoPorIndice(indice)];
            return (
              <li key={funcion.titulo} className="min-w-0">
                <Link
                  href={funcion.href}
                  {...("archivo" in funcion && funcion.archivo
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  className={cn(
                    "group animacion-entrada relative flex h-full min-h-44 flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300",
                    "hover:-translate-y-1 hover:shadow-xl hover:shadow-verde-950/10",
                  )}
                  style={{ animationDelay: `${0.05 * indice}s` }}
                >
                  <span
                    aria-hidden="true"
                    className={cn("absolute inset-x-0 top-0 h-1.5", acento.degradado)}
                  />
                  <span className="flex items-center justify-between gap-3 pt-1">
                    <span
                      className={cn(
                        "flex size-13 items-center justify-center rounded-2xl transition-transform group-hover:scale-105",
                        acento.suave,
                        acento.texto,
                      )}
                    >
                      <funcion.icono className="size-6" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className={cn(
                        "size-5 -translate-x-1 opacity-40 transition-all duration-300",
                        "group-hover:translate-x-0 group-hover:opacity-100",
                        acento.texto,
                      )}
                    />
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className="text-xl font-bold">{funcion.titulo}</span>
                    <span className="text-base leading-relaxed text-muted-foreground">
                      {funcion.texto}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const PASOS = [
  { titulo: "Pida la credencial", texto: PASOS_VERIFICACION[0] },
  { titulo: "Escanee el código QR", texto: PASOS_VERIFICACION[1] },
  { titulo: "Compruebe el resultado", texto: PASOS_VERIFICACION[2] },
  { titulo: "Consulte el padrón", texto: PASOS_VERIFICACION[3] },
] as const;

/**
 * «Cómo verificar una credencial» como línea de tiempo vertical en zig-zag
 * (el «How it works» de la referencia): línea conectora central con círculos
 * numerados grandes; el texto alterna de lado en escritorio y se apila en móvil.
 */
export function PasosVerificacion() {
  return (
    <section className="py-16 md:py-24">
      <div className="flex flex-col gap-10">
        <EncabezadoSeccion
          rotulo="Verificación"
          titulo="Cómo verificar una credencial"
          descripcion={INTRODUCCION_VERIFICACION}
          acento={3}
        />
        <ol className="relative mx-auto flex w-full max-w-4xl flex-col gap-10 md:gap-0">
          {/* Línea conectora: a la izquierda en móvil, centrada en escritorio. */}
          <span
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-8 w-0.5 -translate-x-1/2 rounded-full bg-acento-3-borde/70 md:top-10 md:bottom-10 md:left-1/2"
          />
          {PASOS.map((paso, indice) => {
            const acento = CLASES_ACENTO[acentoPorIndice(indice)];
            const derecha = indice % 2 === 0;
            return (
              <li
                key={paso.titulo}
                className="relative flex items-center md:grid md:grid-cols-2 md:py-9"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "cifra absolute left-8 z-10 flex size-16 -translate-x-1/2 items-center justify-center rounded-full text-2xl font-bold shadow-lg ring-4 ring-background md:left-1/2 md:size-20 md:text-3xl",
                    acento.degradado,
                  )}
                >
                  {indice + 1}
                </span>
                <div
                  className={cn(
                    "flex min-w-0 flex-1 flex-col gap-2 pl-24 md:pl-0",
                    derecha
                      ? "md:col-start-2 md:pl-20"
                      : "md:col-start-1 md:row-start-1 md:items-end md:pr-20 md:text-right",
                  )}
                >
                  <span
                    className={cn("text-sm font-bold tracking-[0.22em] uppercase", acento.texto)}
                  >
                    Paso {indice + 1}
                  </span>
                  <p className="text-xl font-bold md:text-2xl">{paso.titulo}</p>
                  <p className="max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
                    {paso.texto}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="text-base text-muted-foreground">{RENGLON_LEY}</p>
      </div>
    </section>
  );
}

/**
 * «Matriculación» (RN-3.10): llamado destacado para recién egresados, entre la
 * franja de estadísticas del hero y «El Colegio». Es una sección propia, no un
 * cuarto botón del hero, para no romper la lectura mobile.
 */
export function LlamadoMatriculacion() {
  return (
    <section aria-labelledby="titulo-matriculacion" className="py-16 md:py-24">
      <div className="flex flex-col gap-6 rounded-[2rem] border border-border bg-acento-2-suave/60 px-6 py-10 md:px-12">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-bold tracking-[0.22em] uppercase text-acento-2">
            Matriculación
          </span>
          <h2 id="titulo-matriculacion" className="text-3xl font-bold text-balance md:text-4xl">
            ¿Terminó la carrera de podología?
          </h2>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Si quiere ejercer en la provincia de Jujuy, puede iniciar aquí su solicitud de
            matriculación. Vamos a pedirle su nombre, un correo electrónico, un teléfono y qué
            documentos de respaldo declara presentar.
          </p>
        </div>
        <Link
          href="/matricularme"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-lg font-bold text-primary-foreground shadow-md transition-colors outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-fit"
        >
          Quiero matricularme
          <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </section>
  );
}

/**
 * «Más sobre el Colegio»: accesos rápidos a las secciones informativas,
 * con el encabezado de sección y la misma gramática de tarjetas.
 */
export function AccesosRapidos() {
  return (
    <section className="py-16 md:py-24">
      <div className="flex flex-col gap-10">
        <EncabezadoSeccion rotulo="El sitio" titulo="Más sobre el Colegio" acento={4} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {enlacesPublicosSecundarios.map((enlace, indice) => (
            <li key={enlace.href} className="min-w-0">
              <Link
                href={enlace.href}
                className={cn(
                  "group flex h-full min-h-12 flex-col gap-2 rounded-2xl border border-t-4 border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg",
                  [
                    "border-t-acento-1",
                    "border-t-acento-2",
                    "border-t-acento-3",
                    "border-t-acento-4",
                  ][acentoPorIndice(indice) - 1],
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xl font-bold text-primary underline-offset-4 group-hover:underline">
                    {enlace.etiqueta}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-1 group-hover:text-primary"
                  />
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
