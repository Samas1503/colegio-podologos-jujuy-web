import type { CredencialDetalle } from "@/lib/api/tipos";
import { formatearFechaCorta } from "@/lib/formato";
import { SITIO } from "@/config/sitio";

/**
 * Pieza de credencial imprimible, 85 × 55 mm (RN-1.4). Es una sola cara: los datos a la
 * izquierda y el QR a la derecha, porque frente y dorso obligaría a imprimir dos páginas y
 * a alinearlas a mano; en una cara todo lo necesario entra con buena lectura a ese tamaño.
 *
 * Reglas impresas innegociables: sin DNI, sin vencimiento, sin estado de habilitación
 * (la habilitación cambia y se consulta escaneando el QR), sin el token ni la URL como texto.
 * `fotoUrl` hoy llega null (PA-1.7): solo se reserva el hueco si existe.
 *
 * Los tamaños van en `cqw` (porcentaje del ancho de la pieza, vía `@container`) para que la
 * proporción sea la misma en pantalla que en la hoja de 85 mm.
 */
export function PiezaCredencial({
  credencial,
  qrSvg,
}: {
  credencial: CredencialDetalle;
  qrSvg: string;
}) {
  const emitida = formatearFechaCorta(credencial.emitidaEn);
  return (
    <article
      data-testid="pieza-credencial"
      aria-label={`Credencial de ${credencial.nombreCompleto}`}
      className="@container flex aspect-[85/55] w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-card shadow-md [-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:aspect-auto print:h-[55mm] print:w-[85mm] print:max-w-none print:rounded-none print:border-none print:shadow-none"
    >
      <header className="superficie-oscura border-b-[0.6cqw] border-oro bg-marca-oscura px-[4cqw] py-[1.6cqw] text-primary-foreground">
        <p className="text-[3.2cqw] leading-tight font-bold tracking-wide uppercase">
          {SITIO.nombre}
        </p>
        <p className="text-[2.7cqw] leading-tight font-medium text-oro">{SITIO.ley}</p>
      </header>
      <div className="flex min-h-0 flex-1 items-center gap-[3cqw] px-[4cqw] py-[1.5cqw]">
        {credencial.fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- la foto la sirve la API tal cual
          <img
            src={credencial.fotoUrl}
            alt={`Foto de ${credencial.nombreCompleto}`}
            className="aspect-[3/4] w-[16cqw] shrink-0 rounded-[1cqw] border border-border object-cover"
          />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-[0.8cqw]">
          <p className="truncate text-[4.4cqw] leading-tight font-bold text-pretty">
            {credencial.nombreCompleto}
          </p>
          <p className="cifra text-[7.5cqw] leading-none font-bold tracking-wide text-primary">
            {credencial.matricula}
          </p>
          {emitida ? (
            <p className="text-[2.9cqw] leading-tight text-muted-foreground">
              Emitida el {emitida}
            </p>
          ) : null}
        </div>
        <div className="flex w-[25cqw] shrink-0 flex-col items-center gap-[0.8cqw]">
          <div
            role="img"
            aria-label="Código QR de verificación de matrícula"
            className="aspect-square w-full [&>svg]:block [&>svg]:size-full"
            // El SVG lo genera el paquete `qrcode` en el servidor (ver lib/credencial/qr.ts);
            // nunca viene de la API ni de la entrada del usuario.
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="text-center text-[2.6cqw] leading-tight text-muted-foreground">
            Verificación de matrícula
          </p>
        </div>
      </div>
    </article>
  );
}
