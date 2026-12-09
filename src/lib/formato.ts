/** Zona del tenant. Las fechas de la API llegan en UTC. */
export const ZONA_HORARIA = "America/Argentina/Jujuy";

const fecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: ZONA_HORARIA });
const fechaCorta = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: ZONA_HORARIA,
});
const fechaHora = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: ZONA_HORARIA,
});

function aFecha(valor: string | Date | null | undefined) {
  if (!valor) return null;
  const d = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** «8 de diciembre de 2026». Devuelve null si el valor no es una fecha. */
export function formatearFecha(valor: string | Date | null | undefined) {
  const d = aFecha(valor);
  return d ? fecha.format(d) : null;
}

/** «08/12/2026», para la credencial impresa. */
export function formatearFechaCorta(valor: string | Date | null | undefined) {
  const d = aFecha(valor);
  return d ? fechaCorta.format(d) : null;
}

/** «8 de diciembre de 2026, 10:30». */
export function formatearFechaHora(valor: string | Date | null | undefined) {
  const d = aFecha(valor);
  return d ? fechaHora.format(d) : null;
}
