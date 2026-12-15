import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { claseDeError } from "@/lib/api/errores";
import type { Archivo, Documento, Formacion, ProfesionalDetalle } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { formatearFechaHora } from "@/lib/formato";
import { hrefConFiltrosDocumentacion } from "@/lib/documentacion/filtros";
import { actividadDeLegajo } from "@/lib/legajos/actividad";
import { entradasDeDatos } from "@/lib/legajos/datos";
import { fotoEnArchivos } from "@/lib/legajos/fotos";
import { ordenarFormacion, tituloPrincipal } from "@/lib/legajos/perfil";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoError } from "@/components/estados/estado-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ArchivosLegajo } from "@/components/legajos/ficha/archivos-legajo";
import { DatosPlanilla } from "@/components/legajos/ficha/datos-planilla";
import { DocumentacionLegajo } from "@/components/legajos/ficha/documentacion-legajo";
import { CambioHabilitacion } from "@/components/legajos/ficha/cambio-habilitacion";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { RequisitosMatriculacion } from "@/components/legajos/requisitos-matriculacion";
import { ActividadReciente } from "@/components/perfil/actividad-reciente";
import { BloqueCambiarFoto } from "@/components/perfil/bloque-cambiar-foto";
import { CabeceraPerfil } from "@/components/perfil/cabecera-perfil";
import { TarjetaCredencialResumen } from "@/components/perfil/tarjeta-credencial-resumen";
import { TarjetaDocumentacion } from "@/components/perfil/tarjeta-documentacion";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Loading from "./loading";

export const metadata: Metadata = {
  title: "Ficha de legajo",
};

export default function Page(props: PageProps<"/panel/legajos/[profesionalId]">) {
  return (
    <Suspense fallback={<Loading />}>
      <ContenidoFicha params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

function requestIdDe(error: unknown): string | null {
  return error && typeof error === "object" && "requestId" in error
    ? String(error.requestId)
    : null;
}

async function ContenidoFicha({
  params,
  searchParams,
}: {
  params: PageProps<"/panel/legajos/[profesionalId]">["params"];
  searchParams: PageProps<"/panel/legajos/[profesionalId]">["searchParams"];
}) {
  const [{ profesionalId }, consulta] = await Promise.all([params, searchParams]);
  const aviso =
    consulta.creado === "1"
      ? "Legajo creado."
      : consulta.actualizado === "1"
        ? "Legajo actualizado."
        : null;
  const acceso = await requerirPermiso("profesionales.leer", `/panel/legajos/${profesionalId}`);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;
  const { sesion } = acceso;

  // La formación ya viene embebida en la ficha; la documentación y los archivos
  // (foto y actividad) se piden en paralelo para que un error de esas secciones
  // no impida mostrar el legajo.
  const [resultadoProfesional, resultadoDocumentos, resultadoArchivos] = await Promise.allSettled([
    apiServidor().getProfesional(profesionalId),
    apiServidor().listDocumentos({ profesionalId, limite: 100 }),
    apiServidor().listArchivos({ entidadId: profesionalId, limite: 50 }),
  ]);

  if (resultadoProfesional.status === "rejected") {
    const error = resultadoProfesional.reason;
    if (claseDeError(error) === "no-encontrado") {
      return (
        <EstadoVacio
          titulo="No encontrado"
          descripcion="No encontramos ese legajo. Puede haber sido dado de baja o el enlace es incorrecto."
          accion={
            <Button asChild>
              <Link href="/panel/legajos">Volver a legajos</Link>
            </Button>
          }
        />
      );
    }
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar la ficha del legajo. Revise su conexión e intente de nuevo."
        textoNoEncontrado="No encontramos ese legajo. Puede haber sido dado de baja o el enlace es incorrecto."
        volver={`/panel/legajos/${profesionalId}`}
      />
    );
  }

  const profesional = resultadoProfesional.value;
  const documentos: Documento[] | null =
    resultadoDocumentos.status === "fulfilled" ? resultadoDocumentos.value.datos : null;
  const archivos: Archivo[] =
    resultadoArchivos.status === "fulfilled" ? resultadoArchivos.value.datos : [];
  const formacion: Formacion[] = profesional.formacion ?? [];
  const puedeEditar = tienePermiso(sesion, "profesionales.editar");
  const puedeSubirArchivos = tienePermiso(sesion, "archivos.subir");
  const puedeVerArchivos = tienePermiso(sesion, "archivos.leer");
  const puedeVerDocumentos = tienePermiso(sesion, "documentos.leer");
  const puedeRevisarDocumentos = tienePermiso(sesion, "documentos.revisar");
  const puedeValidarFormacion = tienePermiso(sesion, "formacion.validar");
  // Los datos personales se muestran solo si el rol tiene el permiso Y la API los devolvió.
  // Para tesorería (o si el backend no los manda) el bloque no se renderiza.
  const verDatosPersonales =
    tienePermiso(sesion, "profesionales.leer_datos_personales") &&
    profesional.datosPersonales != null;
  // La planilla cruda no tiene esquema y puede traer datos personales (correo, teléfono,
  // documento, domicilio): sin el permiso de datos personales tampoco se muestra.
  const verPlanilla = tienePermiso(sesion, "profesionales.leer_datos_personales");

  // Fechas relativas de la actividad: `connection()` fija el instante al request
  // (sin esto, el prerender de Next 16 rechaza leer el reloj).
  await connection();
  const ahora = new Date();
  const actividad = actividadDeLegajo({
    documentos,
    emitidaEn: profesional.credencial?.emitidaEn ?? null,
    archivos,
  });

  return (
    <Ficha
      profesional={profesional}
      fotoUrl={profesional.fotoUrl ?? fotoEnArchivos(archivos)}
      documentos={documentos}
      errorDocumentos={
        resultadoDocumentos.status === "rejected" ? resultadoDocumentos.reason : null
      }
      archivos={resultadoArchivos.status === "fulfilled" ? archivos : null}
      errorArchivos={resultadoArchivos.status === "rejected" ? resultadoArchivos.reason : null}
      formacion={formacion}
      actividad={actividad}
      ahora={ahora}
      puedeEditar={puedeEditar}
      puedeSubirArchivos={puedeSubirArchivos}
      puedeVerArchivos={puedeVerArchivos}
      puedeVerDocumentos={puedeVerDocumentos}
      puedeRevisarDocumentos={puedeRevisarDocumentos}
      puedeValidarFormacion={puedeValidarFormacion}
      aviso={aviso}
      verDatosPersonales={verDatosPersonales}
      verPlanilla={verPlanilla}
    />
  );
}

function Definicion({ termino, children }: { termino: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-base font-bold text-muted-foreground">{termino}</dt>
      <dd className="text-lg">{children}</dd>
    </div>
  );
}

function Ficha({
  profesional,
  fotoUrl,
  documentos,
  errorDocumentos,
  archivos,
  errorArchivos,
  formacion,
  actividad,
  ahora,
  puedeEditar,
  puedeSubirArchivos,
  puedeVerArchivos,
  puedeVerDocumentos,
  puedeRevisarDocumentos = false,
  puedeValidarFormacion = false,
  aviso,
  verDatosPersonales,
  verPlanilla,
}: {
  profesional: ProfesionalDetalle;
  fotoUrl: string | null;
  documentos: Documento[] | null;
  errorDocumentos: unknown;
  archivos: Archivo[] | null;
  errorArchivos: unknown;
  formacion: Formacion[];
  actividad: ReturnType<typeof actividadDeLegajo>;
  ahora: Date;
  puedeEditar: boolean;
  puedeSubirArchivos: boolean;
  puedeVerArchivos: boolean;
  puedeVerDocumentos: boolean;
  puedeRevisarDocumentos?: boolean;
  puedeValidarFormacion?: boolean;
  aviso: string | null;
  verDatosPersonales: boolean;
  verPlanilla: boolean;
}) {
  const entradas = entradasDeDatos(profesional.datos ?? {});
  const rutaCredencial = `/panel/legajos/${profesional.id}/credencial`;
  const itemsFormacion = ordenarFormacion(formacion);

  // Tarjeta de documentación: las filas ya no tienen estado «faltante» (RN-1.18);
  // el conteo de faltantes sale del resumen embebido del legajo hasta rehacer la tarjeta.
  const faltantesTarjeta: { clave: string; nombre: string }[] = [];
  const presentadosTarjeta =
    documentos?.filter((doc) => doc.estado === "presentado" || doc.estado === "aprobado").length ??
    profesional.documentacion.presentados;
  const totalTarjeta = presentadosTarjeta + profesional.documentacion.faltantes;
  const cantidadFaltantesTarjeta = profesional.documentacion.faltantes;

  // Índice interno: la ficha es larga y las anclas saltan a cada sección visible.
  const seccionesFicha = [
    { href: "#datos-legajo", etiqueta: "Datos del legajo" },
    { href: "#formacion", etiqueta: "Formación" },
    ...(verPlanilla ? [{ href: "#datos-planilla", etiqueta: "Datos de la planilla" }] : []),
    { href: "#documentacion", etiqueta: "Documentación" },
    ...(puedeVerArchivos ? [{ href: "#archivos", etiqueta: "Archivos" }] : []),
  ];

  return (
    <div className="flex flex-col gap-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/panel/legajos">Legajos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{profesional.nombreCompleto}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {aviso ? (
        <p
          role="status"
          className="rounded-2xl border border-exito bg-exito-fondo px-4 py-3 font-bold text-exito"
        >
          {aviso}
        </p>
      ) : null}

      <CabeceraPerfil
        nombreCompleto={profesional.nombreCompleto}
        fotoUrl={fotoUrl}
        estadoHabilitacion={profesional.estadoHabilitacion}
        matricula={profesional.matricula}
        tituloProfesional={tituloPrincipal(formacion)}
        fechaAltaMatricula={profesional.fechaAltaMatricula}
        lugarAtencion={profesional.lugarAtencion}
        datosPrivados={
          verDatosPersonales && profesional.datosPersonales
            ? {
                etiqueta: "Datos personales",
                aviso: "Datos personales: uso interno del Colegio. El acceso queda registrado.",
                contacto: true,
                datos: profesional.datosPersonales,
              }
            : null
        }
        acciones={
          <>
            {puedeEditar ? (
              <Button asChild variant="outline">
                <Link href={`/panel/legajos/${profesional.id}/editar`}>Editar legajo</Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link href={rutaCredencial}>Ver credencial</Link>
            </Button>
            {puedeSubirArchivos ? (
              <BloqueCambiarFoto entidadId={profesional.id} nivelEncabezado={2} />
            ) : null}
          </>
        }
      />

      {/* Enlaces a anclas de esta misma página: `<a>` común, no `Link` (no hay
          navegación de ruta, solo desplazamiento a la sección). */}
      <nav aria-label="Secciones de la ficha">
        <ul className="flex flex-wrap gap-2">
          {seccionesFicha.map((seccion) => (
            <li key={seccion.href}>
              <a
                href={seccion.href}
                className="inline-flex min-h-12 items-center rounded-full border border-border bg-card px-4 font-bold text-primary transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {seccion.etiqueta}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="datos-legajo" className="flex flex-col gap-4">
            <h2 id="datos-legajo" className="text-2xl font-bold">
              Datos del legajo
            </h2>
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Definicion termino="Cuenta vinculada">
                {profesional.userId ? (
                  <>
                    Vinculada{" "}
                    <span className="block text-base text-muted-foreground cifra">
                      {profesional.userId}
                    </span>
                  </>
                ) : (
                  "Sin cuenta vinculada"
                )}
              </Definicion>
              <Definicion termino="Alta del registro">
                {formatearFechaHora(profesional.creadoEn)}
              </Definicion>
              <Definicion termino="Última modificación">
                {formatearFechaHora(profesional.actualizadoEn)}
              </Definicion>
            </dl>
          </section>

          <section aria-labelledby="formacion" className="flex flex-col gap-4">
            <h2 id="formacion" className="text-2xl font-bold">
              Formación
            </h2>
            {formacion === null ? (
              <EstadoVacio
                titulo="Sin formación registrada"
                descripcion="Todavía no hay formación registrada para este legajo."
              />
            ) : (
              <LineaDeTiempoFormacion
                items={itemsFormacion}
                validacion={
                  puedeValidarFormacion
                    ? {
                        profesionalId: profesional.id,
                        respaldoAprobadoPorDocumento: (documentoId) =>
                          documentoId != null &&
                          (documentos ?? []).some(
                            (doc) => doc.id === documentoId && doc.estado === "aprobado",
                          ),
                      }
                    : undefined
                }
              />
            )}
          </section>

          {formacion !== null ? <RequisitosMatriculacion documentos={documentos ?? []} /> : null}

          {verPlanilla ? (
            <section aria-labelledby="datos-planilla" className="flex flex-col gap-4">
              <h2 id="datos-planilla" className="text-2xl font-bold">
                Datos de la planilla
              </h2>
              <p className="text-base text-muted-foreground">
                Estos campos vienen de las planillas del Colegio y todavía no tienen un formato
                definitivo.
              </p>
              {entradas.length > 0 ? (
                <DatosPlanilla entradas={entradas} />
              ) : (
                <EstadoVacio
                  titulo="Sin datos de planilla"
                  descripcion="Este legajo todavía no tiene datos de planilla cargados."
                />
              )}
            </section>
          ) : null}

          <section aria-labelledby="documentacion" className="flex flex-col gap-4">
            <h2 id="documentacion" className="text-2xl font-bold">
              Documentación
            </h2>
            {documentos === null ? (
              <EstadoError
                mensaje="No pudimos cargar la documentación de este legajo. Revise su conexión e intente de nuevo."
                requestId={requestIdDe(errorDocumentos)}
              />
            ) : documentos.length === 0 ? (
              <EstadoVacio
                titulo="Sin documentación"
                descripcion="Todavía no hay documentación registrada para este legajo."
              />
            ) : (
              <DocumentacionLegajo
                profesionalId={profesional.id}
                resumen={profesional.documentacion}
                documentos={documentos}
                puedeRevisar={puedeRevisarDocumentos}
              />
            )}
            {puedeVerDocumentos ? (
              <p>
                <Link
                  href={hrefConFiltrosDocumentacion({})}
                  className="-my-2 inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4"
                >
                  Ver la documentación pendiente del panel
                </Link>
              </p>
            ) : null}
          </section>

          {puedeVerArchivos ? (
            <section aria-labelledby="archivos" className="flex flex-col gap-4">
              <h2 id="archivos" className="text-2xl font-bold">
                Archivos del legajo
              </h2>
              <ArchivosLegajo
                profesionalId={profesional.id}
                archivos={archivos}
                error={errorArchivos}
                puedeSubir={puedeSubirArchivos}
              />
            </section>
          ) : null}
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <TarjetaCredencialResumen
            matricula={profesional.matricula}
            emitidaEn={profesional.credencial?.emitidaEn ?? null}
            href={rutaCredencial}
            textoBoton={profesional.credencial ? "Ver credencial y QR" : "Gestionar credencial"}
          />

          <TarjetaDocumentacion
            presentados={presentadosTarjeta}
            total={totalTarjeta}
            faltantes={faltantesTarjeta}
            cantidadFaltantes={cantidadFaltantesTarjeta}
            hrefSeccion="#documentacion"
            textoSeccion="Ver la documentación del legajo"
            idTitulo="documentacion-resumen"
          />

          {puedeEditar ? (
            <section
              aria-labelledby="habilitacion"
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <h2 id="habilitacion" className="text-2xl font-bold">
                Habilitación
              </h2>
              <CambioHabilitacion
                profesionalId={profesional.id}
                estadoActual={profesional.estadoHabilitacion}
              />
            </section>
          ) : null}

          <ActividadReciente items={actividad} ahora={ahora} />
        </aside>
      </div>
    </div>
  );
}
