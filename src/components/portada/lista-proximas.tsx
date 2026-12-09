import { contenidosPublicos } from "@/lib/api/publico-servidor";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { TarjetaCapacitacion } from "@/components/capacitaciones/tarjeta-capacitacion";

/** Ordena por fecha de inicio; los contenidos sin fecha quedan al final. */
function compararPorInicio(a: ContenidoPublico, b: ContenidoPublico) {
  const fechaA = a.inicio ? Date.parse(a.inicio) : Number.POSITIVE_INFINITY;
  const fechaB = b.inicio ? Date.parse(b.inicio) : Number.POSITIVE_INFINITY;
  return fechaA - fechaB;
}

/**
 * Hasta tres cursos o eventos vigentes para la portada, combinados por fecha de inicio.
 * Un error de la API no rompe la portada: se muestra un aviso discreto (etapa 3, inicio público).
 */
export async function ListaProximasCapacitaciones() {
  let combinados: ContenidoPublico[];
  try {
    const [cursos, eventos] = await Promise.all([
      contenidosPublicos({ tipo: "curso", limite: 3 }),
      contenidosPublicos({ tipo: "evento", limite: 3 }),
    ]);
    combinados = [...cursos.datos, ...eventos.datos].sort(compararPorInicio).slice(0, 3);
  } catch {
    return (
      <p className="text-base text-muted-foreground">
        Las capacitaciones no están disponibles en este momento.
      </p>
    );
  }

  if (combinados.length === 0) {
    return <p className="text-lg">Pronto se publicarán nuevas capacitaciones.</p>;
  }

  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {combinados.map((contenido) => (
        <TarjetaCapacitacion
          key={contenido.id}
          contenido={contenido}
          seccion={contenido.tipo === "evento" ? "eventos" : "cursos"}
        />
      ))}
    </ul>
  );
}
