import type { Contenido } from "@/lib/api/tipos";
import { esTipoCapacitacion } from "@/lib/contenidos/validacion";
import { SubidorArchivos } from "@/components/archivos/subidor-archivos";

/**
 * Sección «Portada» de la edición de un curso o evento: muestra la portada actual
 * por el proxy autenticado `/api/archivos/[archivoId]/contenido` y permite subirla
 * o reemplazarla con el patrón de la ficha de legajo (`SubidorArchivos` con
 * contexto fijo `contenidos/curso` o `contenidos/evento`, vinculado al contenido).
 * El backend valida que el contexto coincida con el tipo y que el contenido exista.
 * Solo en edición (al crear, el contenido todavía no existe); autoridad y
 * legislación no la muestran porque el contrato no les sirve portada.
 * Sin `archivos.subir` la sección queda de solo lectura.
 */
export function SeccionPortada({
  contenido,
  puedeSubir,
}: {
  contenido: Contenido;
  puedeSubir: boolean;
}) {
  if (!esTipoCapacitacion(contenido.tipo)) return null;
  const contexto = contenido.tipo === "curso" ? "contenidos/curso" : "contenidos/evento";
  return (
    <section
      aria-labelledby="titulo-portada"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="titulo-portada" className="text-2xl font-bold">
          Portada
        </h2>
        <p className="text-base text-muted-foreground">
          La imagen que se muestra en la cartelera pública y en el detalle. Sin imagen, el
          sitio muestra una portada ilustrada de marca.
        </p>
      </div>

      {contenido.portada ? (
        // eslint-disable-next-line @next/next/no-img-element -- la sirve la API tal cual
        <img
          src={`/api/archivos/${contenido.portada.archivoId}/contenido`}
          alt="Portada actual"
          className="aspect-video w-full max-w-lg rounded-xl border border-border object-cover"
        />
      ) : (
        <p className="rounded-xl border border-dashed border-input p-4 text-base text-muted-foreground">
          Todavía no tiene portada.
        </p>
      )}

      {puedeSubir ? (
        <SubidorArchivos
          contextoInicial={contexto}
          contextoFijo
          entidadTipo="contenido"
          entidadId={contenido.id}
          aceptar="image/*"
          ayuda="Solo imágenes (JPG, PNG, WebP o GIF). Tamaño máximo: 10 MB."
          textoBoton={contenido.portada ? "Reemplazar portada" : "Subir portada"}
        />
      ) : (
        <p className="text-base text-muted-foreground">
          No tiene permiso para subir archivos.
        </p>
      )}
    </section>
  );
}
