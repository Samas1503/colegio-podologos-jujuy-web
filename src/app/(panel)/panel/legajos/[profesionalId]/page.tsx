import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IdCard, MapPin } from "lucide-react";
import { apiServidor } from "@/lib/api/servidor";
import { claseDeError } from "@/lib/api/errores";
import type { Documento, Formacion, ProfesionalDetalle } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { formatearFecha, formatearFechaHora } from "@/lib/formato";
import { entradasDeDatos } from "@/lib/legajos/datos";
import { ETIQUETA_ESTADO_HABILITACION } from "@/lib/legajos/estado-habilitacion";
import { formacionUnificada } from "@/lib/legajos/perfil";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoError } from "@/components/estados/estado-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { DatosPlanilla } from "@/components/legajos/ficha/datos-planilla";
import { DatosPersonalesLegajo } from "@/components/legajos/ficha/datos-personales";
import { DocumentacionLegajo } from "@/components/legajos/ficha/documentacion-legajo";
import { CambioHabilitacion } from "@/components/legajos/ficha/cambio-habilitacion";
import { InsigniasConfianza } from "@/components/formacion/insignias-confianza";
import { LineaDeTiempoFormacion } from "@/components/formacion/linea-de-tiempo-formacion";
import { RequisitosMatriculacion } from "@/components/legajos/requisitos-matriculacion";
import { Badge } from "@/components/ui/badge";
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

  // La formación ya viene embebida en la ficha; la documentación se pide en paralelo
  // para que un error de esa sección no impida mostrar el legajo.
  const [resultadoProfesional, resultadoDocumentos] = await Promise.allSettled([
    apiServidor().getProfesional(profesionalId),
    apiServidor().listDocumentos({ profesionalId, limite: 100 }),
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
  const formacion: Formacion | null = profesional.formacion ?? null;
  const puedeEditar = tienePermiso(sesion, "profesionales.editar");
  // Los datos personales se muestran solo si el rol tiene el permiso Y la API los devolvió.
  // Para tesorería (o si el backend no los manda) la sección no se renderiza.
  const verDatosPersonales =
    tienePermiso(sesion, "profesionales.leer_datos_personales") &&
    profesional.datosPersonales != null;
  // La planilla cruda no tiene esquema y puede traer datos personales (correo, teléfono,
  // documento, domicilio): sin el permiso de datos personales tampoco se muestra.
  const verPlanilla = tienePermiso(sesion, "profesionales.leer_datos_personales");

  return (
    <Ficha
      profesional={profesional}
      documentos={documentos}
      errorDocumentos={
        resultadoDocumentos.status === "rejected" ? resultadoDocumentos.reason : null
      }
      formacion={formacion}
      errorFormacion={null}
      puedeEditar={puedeEditar}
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
  documentos,
  errorDocumentos,
  formacion,
  errorFormacion,
  puedeEditar,
  aviso,
  verDatosPersonales,
  verPlanilla,
}: {
  profesional: ProfesionalDetalle;
  documentos: Documento[] | null;
  errorDocumentos: unknown;
  formacion: Formacion | null;
  errorFormacion: unknown;
  puedeEditar: boolean;
  aviso: string | null;
  verDatosPersonales: boolean;
  verPlanilla: boolean;
}) {
  const entradas = entradasDeDatos(profesional.datos ?? {});
  const rutaCredencial = `/panel/legajos/${profesional.id}/credencial`;
  const itemsFormacion = formacion ? formacionUnificada(formacion) : [];
  const cantidadConRespaldo = itemsFormacion.filter((item) => item.respaldoDocumental).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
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

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {profesional.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- la foto viene de la API con URL propia
            <img
              src={profesional.fotoUrl}
              alt={`Foto de ${profesional.nombreCompleto}`}
              className="size-16 rounded-full border border-border object-cover"
            />
          ) : null}
          <h1 className="text-3xl font-bold">{profesional.nombreCompleto}</h1>
          <EstadoHabilitacionInsignia estado={profesional.estadoHabilitacion} />
          {puedeEditar ? (
            <Button asChild variant="outline">
              <Link href={`/panel/legajos/${profesional.id}/editar`}>Editar legajo</Link>
            </Button>
          ) : null}
        </div>
        {aviso ? (
          <p
            role="status"
            className="rounded-xl border border-exito bg-exito-fondo px-4 py-3 font-bold text-exito"
          >
            {aviso}
          </p>
        ) : null}
        <p className="cifra text-2xl font-bold text-primary">{profesional.matricula}</p>

        <InsigniasConfianza
          estadoHabilitacion={profesional.estadoHabilitacion}
          fechaAltaMatricula={profesional.fechaAltaMatricula}
          cantidadConRespaldo={cantidadConRespaldo}
        />

        {profesional.especialidades && profesional.especialidades.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Especialidades">
            {profesional.especialidades.map((especialidad) => (
              <li key={especialidad}>
                <Badge variant="secondary" className="text-base">
                  {especialidad}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}

        {profesional.lugarAtencion ? (
          <p className="flex items-center gap-2 text-lg text-muted-foreground">
            <MapPin aria-hidden="true" className="size-5 shrink-0" />
            <span>
              <span className="font-bold text-foreground">Lugar de atención:</span>{" "}
              {profesional.lugarAtencion}
            </span>
          </p>
        ) : null}
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-10">
          <section aria-labelledby="datos-legajo" className="flex flex-col gap-4">
            <h2 id="datos-legajo" className="text-2xl font-bold">
              Datos del legajo
            </h2>
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Definicion termino="Nombre completo">{profesional.nombreCompleto}</Definicion>
              <Definicion termino="Matrícula">
                <span className="cifra">{profesional.matricula}</span>
              </Definicion>
              <Definicion termino="Estado de habilitación">
                {ETIQUETA_ESTADO_HABILITACION[profesional.estadoHabilitacion]}
              </Definicion>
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
              {profesional.fechaAltaMatricula ? (
                <Definicion termino="Alta en la matrícula">
                  {formatearFecha(profesional.fechaAltaMatricula)}
                </Definicion>
              ) : null}
              <Definicion termino="Alta">{formatearFechaHora(profesional.creadoEn)}</Definicion>
              <Definicion termino="Última modificación">
                {formatearFechaHora(profesional.actualizadoEn)}
              </Definicion>
            </dl>
          </section>

          {verDatosPersonales && profesional.datosPersonales ? (
            <DatosPersonalesLegajo
              nombre={profesional.nombre}
              apellido={profesional.apellido}
              datos={profesional.datosPersonales}
            />
          ) : null}

          <section aria-labelledby="formacion" className="flex flex-col gap-4">
            <h2 id="formacion" className="text-2xl font-bold">
              Formación
            </h2>
            {formacion === null ? (
              errorFormacion ? (
                <EstadoError
                  mensaje="No pudimos cargar la formación de este legajo. Revise su conexión e intente de nuevo."
                  requestId={requestIdDe(errorFormacion)}
                />
              ) : (
                <EstadoVacio
                  titulo="Sin formación registrada"
                  descripcion="Todavía no hay formación registrada para este legajo."
                />
              )
            ) : (
              <>
                <LineaDeTiempoFormacion items={itemsFormacion} />
                <RequisitosMatriculacion documentos={documentos ?? []} />
              </>
            )}
          </section>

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
              <DocumentacionLegajo resumen={profesional.documentacion} documentos={documentos} />
            )}
            <p>
              <Link
                href="/panel/documentacion"
                className="font-bold text-primary underline underline-offset-4"
              >
                Ir a la documentación del panel
              </Link>
            </p>
          </section>
        </div>

        <aside className="flex flex-col gap-10">
          <section aria-labelledby="credencial" className="flex flex-col gap-4">
            <h2 id="credencial" className="text-2xl font-bold">
              Credencial
            </h2>
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <IdCard aria-hidden="true" className="mt-1 size-6 text-primary" />
                {profesional.credencial ? (
                  <p className="text-lg">
                    Credencial vigente emitida el {formatearFecha(profesional.credencial.emitidaEn)}
                    .
                  </p>
                ) : (
                  <p className="text-lg">Todavía no hay credencial vigente para este legajo.</p>
                )}
              </div>
              <div>
                <Button asChild>
                  <Link href={rutaCredencial}>
                    {profesional.credencial ? "Ver credencial y QR" : "Gestionar credencial"}
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          {puedeEditar ? (
            <section aria-labelledby="habilitacion" className="flex flex-col gap-4">
              <h2 id="habilitacion" className="text-2xl font-bold">
                Habilitación
              </h2>
              <div className="rounded-xl border border-border bg-card p-5">
                <CambioHabilitacion
                  profesionalId={profesional.id}
                  estadoActual={profesional.estadoHabilitacion}
                />
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
