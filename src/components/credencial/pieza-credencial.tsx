"use client";

import { useEffect, useId, useState } from "react";
import { CheckCircle2, UserRound } from "lucide-react";
import type { CredencialDetalle } from "@/lib/api/tipos";
import { formatearFechaCorta } from "@/lib/formato";
import { SITIO } from "@/config/sitio";
import { ImagenLogo } from "@/components/marca/imagen-logo";

/**
 * Pieza de credencial imprimible, 85 × 55 mm, frente y dorso (RN-1.4).
 * Los tamaños van en `cqw` (porcentaje del ancho de la pieza, vía `@container`)
 * para que la proporción sea la misma en pantalla, en el visor y en la hoja.
 * Reglas impresas innegociables: sin DNI, sin vencimiento, sin estado de
 * habilitación (la habilitación se consulta escaneando el QR), sin el token.
 */
const CLASE_PIEZA =
  "@container relative flex aspect-[85/55] w-full flex-col overflow-hidden rounded-lg " +
  "border border-border bg-white text-card-foreground shadow-md " +
  "[-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:aspect-auto";

const AFIRMACIONES_DORSO = [
  "Profesional de la Salud Podológica.",
  `Matriculación habilitante para el ejercicio de la Podología en la Provincia de Jujuy, conforme a la ${SITIO.ley}.`,
  "Esta credencial es personal e intransferible y acredita la inscripción en la matrícula provincial.",
] as const;

/** Guilloche tenue de fondo: patrón SVG inline, sin assets. */
function Guilloche({ patronId }: { patronId: string }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
      <defs>
        <pattern
          id={patronId}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(25)"
        >
          <path
            d="M0 7 Q3.5 2.5 7 7 T14 7"
            fill="none"
            stroke="#0b5d3b"
            strokeOpacity="0.06"
            strokeWidth="0.5"
          />
          <path
            d="M0 7 Q3.5 11.5 7 7 T14 7"
            fill="none"
            stroke="#0b5d3b"
            strokeOpacity="0.06"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patronId})`} />
    </svg>
  );
}

/** Encabezado institucional compartido por frente y dorso (~30% de la altura de la pieza). */
function EncabezadoCredencial() {
  return (
    <header className="flex items-center gap-[2.5cqw] border-b-[0.8cqw] border-oro bg-gradient-to-r from-verde-800 to-verde-600 px-[3.5cqw] py-[3cqw] text-white">
      <ImagenLogo archivo="insignia" className="h-auto w-[15cqw] shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <p className="text-[3.1cqw] font-bold tracking-wide whitespace-nowrap">
          COLEGIO DE PODÓLOGOS
        </p>
        <p className="mt-[0.6cqw] text-[2.2cqw] font-medium tracking-wider">
          DE LA PROVINCIA DE JUJUY
        </p>
        <p className="text-[2.2cqw] font-semibold tracking-wider text-oro">
          {SITIO.ley.toUpperCase()}
        </p>
      </div>
      <p className="shrink-0 self-center rounded-full border-[0.3cqw] border-oro px-[1.8cqw] py-[0.6cqw] text-[1.9cqw] leading-none font-bold tracking-wider text-oro whitespace-nowrap">
        CREDENCIAL PROFESIONAL
      </p>
    </header>
  );
}

/** Cara frontal: foto, nombre, matrícula destacada y fecha de emisión. */
export function FrenteCredencial({
  credencial,
  fotoUrl,
  titulo,
}: {
  credencial: CredencialDetalle;
  /** Foto resuelta por la página (`credencial.fotoUrl ?? fotoDeProfesional`). */
  fotoUrl?: string | null;
  titulo?: string | null;
}) {
  const patronId = useId();
  const foto = fotoUrl ?? credencial.fotoUrl;
  const emitida = formatearFechaCorta(credencial.emitidaEn);
  return (
    <article
      data-testid="pieza-credencial-frente"
      aria-label={`Frente de la credencial de ${credencial.nombreCompleto}`}
      className={CLASE_PIEZA}
    >
      <EncabezadoCredencial />
      <div className="relative min-h-0 flex-1 bg-verde-50">
        <Guilloche patronId={patronId} />
        <div className="relative flex h-full items-center gap-[3.5cqw] px-[4cqw] py-[2cqw]">
          <div className="flex aspect-[3/4] w-[17cqw] shrink-0 items-center justify-center overflow-hidden rounded-[1.5cqw] border-[0.6cqw] border-oro bg-verde-100">
            {foto ? (
              // eslint-disable-next-line @next/next/no-img-element -- la foto la sirve la API tal cual
              <img
                src={foto}
                alt={`Foto de ${credencial.nombreCompleto}`}
                className="size-full object-cover"
              />
            ) : (
              <UserRound
                aria-hidden="true"
                className="size-[10cqw] text-verde-300"
                strokeWidth={1.5}
              />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[1.4cqw]">
            <p className="text-[2.4cqw] font-semibold tracking-[0.18em] text-verde-700 uppercase">
              Profesional matriculado/a
            </p>
            <p className="text-[4.6cqw] leading-tight font-bold text-pretty">
              {credencial.nombreCompleto}
            </p>
            {titulo ? (
              <p className="text-[2.7cqw] leading-tight text-muted-foreground">{titulo}</p>
            ) : null}
            <div className="border-l-[1cqw] border-oro bg-verde-800 px-[2.5cqw] py-[1.4cqw] text-white">
              <p className="text-[2.2cqw] font-medium tracking-widest text-oro-100">
                MATRÍCULA PROVINCIAL N.º
              </p>
              <p className="cifra text-[6cqw] leading-none font-bold tracking-wide">
                {credencial.matricula}
              </p>
            </div>
            {emitida ? (
              <p className="text-[2.6cqw] font-semibold tracking-wide">
                EMISIÓN <span className="cifra font-bold text-verde-800">{emitida}</span>
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <footer className="border-t-[0.3cqw] border-verde-200 bg-verde-100 px-[4cqw] py-[1cqw] text-center text-[2.1cqw] font-semibold tracking-wider text-verde-800">
        {`${SITIO.nombre.toUpperCase()} · ${SITIO.ley.toUpperCase()} · CREDENCIAL PROFESIONAL`}
      </footer>
    </article>
  );
}

/** Cara dorsal: acreditación, QR de verificación, firma y contacto del Colegio. */
export function DorsoCredencial({
  credencial,
  qrSvg,
}: {
  credencial: CredencialDetalle;
  qrSvg: string;
}) {
  const patronId = useId();
  return (
    <article
      data-testid="pieza-credencial-dorso"
      aria-label={`Dorso de la credencial de ${credencial.nombreCompleto}`}
      className={CLASE_PIEZA}
    >
      <EncabezadoCredencial />
      <div className="relative min-h-0 flex-1 bg-verde-50">
        <Guilloche patronId={patronId} />
        <div className="relative flex h-full gap-[2.5cqw] px-[3.5cqw] py-[2cqw]">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-[2.8cqw] font-bold tracking-wide text-verde-800">
              ACREDITACIÓN PROFESIONAL
            </p>
            <ul className="mt-[1cqw] flex flex-col gap-[0.8cqw]">
              {AFIRMACIONES_DORSO.map((texto) => (
                <li key={texto} className="flex items-start gap-[1cqw]">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-[0.2cqw] size-[2.6cqw] shrink-0 text-verde-600"
                  />
                  <span className="text-[2.2cqw] leading-snug">{texto}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-[1cqw] text-[2cqw] text-muted-foreground italic">
              En caso de extravío, comunicarse con el Colegio.
            </p>
          </div>
          <div className="flex w-[24cqw] shrink-0 flex-col items-center">
            <div
              role="img"
              aria-label="Código QR de verificación de matrícula"
              className="aspect-square w-[21cqw] [&>svg]:block [&>svg]:size-full"
              // El SVG lo genera el paquete `qrcode` en el servidor (ver lib/credencial/qr.ts);
              // nunca viene de la API ni de la entrada del usuario.
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="mt-[0.6cqw] text-center text-[1.9cqw] font-semibold tracking-wider text-verde-800 whitespace-nowrap">
              VERIFICACIÓN DE MATRÍCULA
            </p>
            <div className="mt-auto flex w-full flex-col items-center pt-[1cqw]">
              <span className="block w-full border-t-[0.4cqw] border-foreground" />
              <p className="pt-[0.4cqw] text-[1.9cqw] font-semibold">{SITIO.firmaCredencial}</p>
            </div>
          </div>
        </div>
      </div>
      <footer className="border-t-[0.3cqw] border-verde-200 bg-verde-100 px-[3cqw] py-[0.8cqw] text-center text-[1.9cqw] leading-snug font-medium tracking-wide text-verde-800">
        <span className="block">
          Tel. {SITIO.contacto.telefono} · {SITIO.contacto.email}
        </span>
        <span className="block">{SITIO.contacto.direccion}</span>
      </footer>
    </article>
  );
}

/** Envoltura de cada cara en pantalla y en la hoja impresa (página propia de 85 × 55 mm). */
function Cara({
  cara,
  separa,
  ocultaEnMovil,
  children,
}: {
  cara: "frente" | "dorso";
  separa?: boolean;
  ocultaEnMovil?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-cara={cara}
      className={`w-full max-w-md shrink-0 print:block print:w-[85mm] print:max-w-none lg:block ${ocultaEnMovil ? "hidden" : ""} ${separa ? "print:[break-after:page]" : ""}`}
    >
      <div className="print:h-[54mm] print:w-[85mm] print:overflow-hidden [&>article]:print:h-full [&>article]:print:rounded-none [&>article]:print:border-none [&>article]:print:shadow-none">
        {children}
      </div>
    </div>
  );
}

/**
 * Credencial completa: en pantalla solapa «Frente»/«Dorso» hasta lg, donde se ven
 * ambas caras una al lado de la otra; al imprimir, cada cara ocupa su propia hoja
 * de 85 × 55 mm y el resto queda oculto (`print:hidden` en el cromo de la página).
 */
export function CredencialProfesional({
  credencial,
  qrSvg,
  fotoUrl,
  titulo,
}: {
  credencial: CredencialDetalle;
  qrSvg: string;
  fotoUrl?: string | null;
  titulo?: string | null;
}) {
  // La página impresa es `credencial` (85 × 55 mm): el nombre se hereda desde <body>
  // hasta cada cara; sin esto, los ancestros sin nombre generan una hoja en blanco.
  useEffect(() => {
    document.documentElement.dataset.impresionPagina = "credencial";
    return () => {
      delete document.documentElement.dataset.impresionPagina;
    };
  }, []);

  const [cara, setCara] = useState<"frente" | "dorso">("frente");

  return (
    <div className="flex flex-col gap-4">
      {/* Las solapas solo cambian qué cara se ve en pantallas angostas; cada cara
          se renderiza una sola vez y en lg se muestran ambas lado a lado. */}
      <div className="lg:hidden print:hidden">
        <div
          role="group"
          aria-label="Cara de la credencial"
          className="flex w-full max-w-md rounded-full bg-muted p-1"
        >
          {(["frente", "dorso"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cara === c}
              onClick={() => setCara(c)}
              className={`min-h-12 flex-1 rounded-full px-4 text-base ${
                cara === c
                  ? "bg-background font-bold text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              {c === "frente" ? "Frente" : "Dorso"}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
        <Cara cara="frente" separa ocultaEnMovil={cara !== "frente"}>
          <FrenteCredencial credencial={credencial} fotoUrl={fotoUrl} titulo={titulo} />
        </Cara>
        <Cara cara="dorso" ocultaEnMovil={cara !== "dorso"}>
          <DorsoCredencial credencial={credencial} qrSvg={qrSvg} />
        </Cara>
      </div>
    </div>
  );
}
