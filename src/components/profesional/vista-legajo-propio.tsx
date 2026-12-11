import type { ReactNode } from "react";
import type { LegajoPropio } from "@/lib/api/tipos";
import type { ItemActividad } from "@/lib/legajos/actividad";
import { formacionUnificada, tituloPrincipal } from "@/lib/legajos/perfil";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { ActividadReciente } from "@/components/perfil/actividad-reciente";
import { BloqueCambiarFoto } from "@/components/perfil/bloque-cambiar-foto";
import { CabeceraPerfil } from "@/components/perfil/cabecera-perfil";
import { TarjetaCredencialResumen } from "@/components/perfil/tarjeta-credencial-resumen";
import { TarjetaDocumentacion } from "@/components/perfil/tarjeta-documentacion";

/**
 * Legajo propio en solo lectura con la misma cabecera de perfil que la ficha:
 * nombre como h2 (el h1 de la página es «Mi legajo»), datos personales propios,
 * línea de tiempo de formación y columna lateral con la credencial, la
 * documentación pendiente y la actividad reciente.
 */
export function VistaLegajoPropio({
  legajo,
  fotoUrl,
  actividad,
  ahora,
  puedeSubirFoto,
  subidorDocumentacion,
}: {
  legajo: LegajoPropio;
  fotoUrl?: string | null;
  actividad?: ItemActividad[];
  ahora?: Date;
  puedeSubirFoto?: boolean;
  /** El formulario de subida de documentación (lo arma la página). */
  subidorDocumentacion?: ReactNode;
}) {
  const itemsFormacion = legajo.formacion ? formacionUnificada(legajo.formacion) : [];

  return (
    <div className="flex flex-col gap-8">
      <CabeceraPerfil
        nombreCompleto={legajo.nombreCompleto}
        fotoUrl={fotoUrl}
        estadoHabilitacion={legajo.estadoHabilitacion}
        matricula={legajo.matricula}
        tituloProfesional={tituloPrincipal(legajo.formacion)}
        fechaAltaMatricula={legajo.fechaAltaMatricula}
        lugarAtencion={legajo.lugarAtencion}
        especialidades={legajo.especialidades ?? []}
        nivelTitulo={2}
        datosPrivados={
          legajo.datosPersonales
            ? {
                etiqueta: "Mis datos personales",
                nota: "Si algún dato no es correcto, avísele a secretaría.",
                contacto: false,
                datos: legajo.datosPersonales,
              }
            : null
        }
        acciones={
          puedeSubirFoto ? (
            <BloqueCambiarFoto entidadId={legajo.id} texto="Cambiar mi foto" nivelEncabezado={3} />
          ) : null
        }
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="mi-formacion" className="flex flex-col gap-4">
            <h2 id="mi-formacion" className="text-2xl font-bold">
              Mi formación
            </h2>
            <LineaDeTiempoFormacion items={itemsFormacion} />
          </section>

          {subidorDocumentacion ? (
            <section aria-labelledby="subir-documentacion" className="flex flex-col gap-3">
              <h2 id="subir-documentacion" className="text-2xl font-bold">
                Subir documentación
              </h2>
              <p className="text-lg text-muted-foreground">
                Puede adjuntar una imagen o documento de su legajo. Queda registrado con su ficha.
              </p>
              {subidorDocumentacion}
            </section>
          ) : null}
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <TarjetaCredencialResumen
            matricula={legajo.matricula}
            href="/profesional/mi-credencial"
            textoBoton="Mi credencial"
            idTitulo="tarjeta-mi-credencial"
          />

          <TarjetaDocumentacion
            faltantes={legajo.documentacionFaltante.map((tipo) => ({
              clave: tipo.codigo,
              nombre: tipo.nombre,
            }))}
            hrefSeccion={subidorDocumentacion ? "#subir-documentacion" : undefined}
            textoSeccion="Ir a subir documentación"
            idTitulo="mi-documentacion"
          />

          {actividad && ahora ? (
            <ActividadReciente items={actividad} ahora={ahora} idTitulo="mi-actividad" />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
