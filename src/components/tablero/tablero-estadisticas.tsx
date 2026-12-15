import Link from "next/link";
import { BadgeCheck, CalendarDays, FileWarning, Users } from "lucide-react";
import { ESTADOS_REGISTRO, type Estadisticas } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import { hrefConFiltrosDocumentacion } from "@/lib/documentacion/filtros";
import { formatearNumero, porcentaje } from "@/components/graficos/formato";
import { AnilloProgreso } from "@/components/graficos/anillo-progreso";
import { GraficoArea } from "@/components/graficos/grafico-area";
import { GraficoBarras } from "@/components/graficos/grafico-barras";
import { GraficoBarrasHorizontales } from "@/components/graficos/grafico-barras-horizontales";
import { GraficoDona } from "@/components/graficos/grafico-dona";
import { TarjetaGrafico } from "@/components/graficos/tarjeta-grafico";
import { TarjetaIndicador } from "@/components/graficos/tarjeta-indicador";
import { EstadoRegistroInsignia } from "@/components/usuarios/estado-registro";
import {
  datosAltasPorAnio,
  filasEspecialidades,
  filasFaltantesPorTipo,
  filasLocalidades,
  recientesVisibles,
  segmentosEstadoMatricula,
  seriePorDia,
  seriePorMes,
  seriesActividadesPorMes,
} from "./transformaciones";

type Bloque<K extends keyof Estadisticas> = NonNullable<Estadisticas[K]>;

/**
 * Tablero del inicio del panel. El backend manda cada bloque en null cuando el rol
 * no tiene su permiso de base: la interfaz solo refleja eso (un bloque null no se
 * muestra); nunca deduce secciones desde el rol.
 */
export function TableroEstadisticas({ estadisticas }: { estadisticas: Estadisticas }) {
  const { legajos, credenciales, documentacion, contenidos, usuarios, actividad } = estadisticas;
  const hayAlgo = Boolean(
    legajos || credenciales || documentacion || contenidos || usuarios || actividad,
  );
  const hayIndicadores = Boolean(legajos || documentacion || contenidos);

  if (!hayAlgo) {
    return (
      <p className="rounded-2xl border bg-card px-5 py-4 text-lg text-muted-foreground shadow-sm">
        Todavía no hay estadísticas disponibles para su cuenta.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {hayIndicadores ? (
        <ul
          aria-label="Indicadores principales"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {legajos ? (
            <li>
              <TarjetaIndicador
                etiqueta="Matriculados"
                valor={legajos.total}
                icono={Users}
                acento={1}
                href="/panel/legajos"
              />
            </li>
          ) : null}
          {legajos ? (
            <li>
              <TarjetaIndicador
                etiqueta="Habilitados"
                valor={legajos.porEstado.habilitado}
                detalle={`${porcentaje(legajos.porEstado.habilitado, legajos.total)} % del total`}
                icono={BadgeCheck}
                acento={2}
                href="/panel/legajos"
                retardo={0.05}
              />
            </li>
          ) : null}
          {documentacion ? (
            <li>
              <TarjetaIndicador
                etiqueta="Documentación pendiente"
                valor={documentacion.legajosConFaltantes}
                detalle={`legajos con faltantes en ${documentacion.anio}`}
                icono={FileWarning}
                acento={3}
                href={hrefConFiltrosDocumentacion({ anio: documentacion.anio })}
                retardo={0.1}
              />
            </li>
          ) : null}
          {contenidos ? (
            <li>
              <TarjetaIndicador
                etiqueta="Próximas actividades"
                valor={contenidos.proximos}
                detalle="cursos y eventos vigentes"
                icono={CalendarDays}
                acento={4}
                href="/panel/sitio-publico"
                retardo={0.15}
              />
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {legajos ? <SeccionEstadoMatricula legajos={legajos} /> : null}
        {documentacion ? <SeccionDocumentacion documentacion={documentacion} /> : null}
        {legajos ? <SeccionAltasPorAnio legajos={legajos} /> : null}
        {legajos ? <SeccionEspecialidades legajos={legajos} /> : null}
        {legajos ? <SeccionLocalidades legajos={legajos} /> : null}
        {credenciales ? <SeccionCredenciales credenciales={credenciales} /> : null}
        {contenidos ? <SeccionActividadesPorMes contenidos={contenidos} /> : null}
        {usuarios ? <SeccionUsuarios usuarios={usuarios} /> : null}
        {actividad ? <SeccionActividad actividad={actividad} /> : null}
      </div>
    </div>
  );
}

/** Texto breve en lugar de un gráfico sin filas (bloque presente pero vacío). */
function SinFilas({ children }: { children: string }) {
  return <p className="text-base text-muted-foreground">{children}</p>;
}

function SeccionEstadoMatricula({ legajos }: { legajos: Bloque<"legajos"> }) {
  const segmentos = segmentosEstadoMatricula(legajos.porEstado);
  return (
    <TarjetaGrafico
      id="estado-matricula"
      titulo="Estado de la matrícula"
      descripcion="Situación de habilitación de los matriculados."
    >
      {legajos.total > 0 ? (
        <GraficoDona
          segmentos={segmentos}
          centro={{ valor: formatearNumero(legajos.total), etiqueta: "matriculados" }}
          etiquetaLeyenda="Matriculados por estado de habilitación"
        />
      ) : (
        <SinFilas>Todavía no hay legajos registrados.</SinFilas>
      )}
    </TarjetaGrafico>
  );
}

function SeccionDocumentacion({ documentacion }: { documentacion: Bloque<"documentacion"> }) {
  const filas = filasFaltantesPorTipo(documentacion.faltantesPorTipo);
  return (
    <TarjetaGrafico
      id="documentacion-faltante"
      titulo="Documentación faltante por tipo"
      descripcion={`Legajos que deben cada documento obligatorio en ${documentacion.anio}.`}
      accion={
        <Link
          href={hrefConFiltrosDocumentacion({ anio: documentacion.anio })}
          className="inline-flex min-h-12 items-center rounded-full border border-border px-5 font-bold text-primary transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Ver el detalle
        </Link>
      }
    >
      {filas.length > 0 ? (
        <GraficoBarrasHorizontales
          filas={filas}
          etiqueta="Tipos de documento con más faltantes"
          total={documentacion.legajosConFaltantes + documentacion.legajosCompletos}
        />
      ) : (
        <SinFilas>Ningún legajo debe documentación obligatoria.</SinFilas>
      )}
    </TarjetaGrafico>
  );
}

function SeccionAltasPorAnio({ legajos }: { legajos: Bloque<"legajos"> }) {
  const datos = datosAltasPorAnio(legajos.altasPorAnio);
  return (
    <TarjetaGrafico
      id="altas-por-anio"
      titulo="Altas por año"
      descripcion="Matriculados según el año de alta de su matrícula."
    >
      {datos.length > 0 ? (
        <GraficoBarras datos={datos} etiqueta="Altas de matrícula por año" />
      ) : (
        <SinFilas>No hay fechas de alta registradas.</SinFilas>
      )}
      {legajos.sinFechaAlta > 0 ? (
        <p className="text-base text-muted-foreground">
          {formatearNumero(legajos.sinFechaAlta)}{" "}
          {legajos.sinFechaAlta === 1
            ? "legajo no tiene fecha de alta registrada."
            : "legajos no tienen fecha de alta registrada."}
        </p>
      ) : null}
    </TarjetaGrafico>
  );
}

function SeccionEspecialidades({ legajos }: { legajos: Bloque<"legajos"> }) {
  const filas = filasEspecialidades(legajos.especialidades);
  return (
    <TarjetaGrafico
      id="especialidades"
      titulo="Especialidades"
      descripcion="Especialidades declaradas en los legajos."
    >
      {filas.length > 0 ? (
        <GraficoBarrasHorizontales filas={filas} etiqueta="Especialidades más frecuentes" />
      ) : (
        <SinFilas>Todavía no hay especialidades registradas en los legajos.</SinFilas>
      )}
    </TarjetaGrafico>
  );
}

function SeccionLocalidades({ legajos }: { legajos: Bloque<"legajos"> }) {
  const filas = filasLocalidades(legajos.porLocalidad);
  return (
    <TarjetaGrafico
      id="localidades"
      titulo="Localidades"
      descripcion="Localidades de atención declaradas por los matriculados."
    >
      {filas.length > 0 ? (
        <GraficoBarrasHorizontales filas={filas} etiqueta="Localidades con más matriculados" />
      ) : (
        <SinFilas>Todavía no hay localidades de atención registradas.</SinFilas>
      )}
    </TarjetaGrafico>
  );
}

function SeccionCredenciales({ credenciales }: { credenciales: Bloque<"credenciales"> }) {
  const serie = seriePorMes(credenciales.emitidasPorMes);
  const emitidas = credenciales.emitidasPorMes.some((fila) => fila.cantidad > 0);
  const porcentajeVigente = porcentaje(credenciales.conCredencialVigente, credenciales.habilitados);
  return (
    <TarjetaGrafico
      id="credenciales-emitidas"
      titulo="Credenciales"
      descripcion="Credenciales emitidas por mes, en los últimos 12 meses."
    >
      {credenciales.emitidasPorMes.length > 0 && emitidas ? (
        <GraficoArea
          titulo="Credenciales emitidas por mes"
          etiquetas={serie.etiquetas}
          etiquetasCortas={serie.etiquetasCortas}
          series={[
            { nombre: "Credenciales emitidas", color: "var(--grafico-1)", valores: serie.valores },
          ]}
          cadaCuanto={4}
        />
      ) : (
        <SinFilas>No se emitieron credenciales en los últimos 12 meses.</SinFilas>
      )}
      <div className="flex flex-wrap items-center gap-5 border-t border-border pt-4">
        <AnilloProgreso
          valor={porcentajeVigente}
          etiqueta="Habilitados con credencial vigente"
          detalle={`${formatearNumero(credenciales.conCredencialVigente)} de ${formatearNumero(
            credenciales.habilitados,
          )}`}
          acento={2}
        />
        <p className="max-w-56 text-base text-muted-foreground">
          {formatearNumero(credenciales.sinCredencialVigente)}{" "}
          {credenciales.sinCredencialVigente === 1
            ? "habilitado todavía no tiene credencial vigente."
            : "habilitados todavía no tienen credencial vigente."}
        </p>
      </div>
    </TarjetaGrafico>
  );
}

function SeccionActividadesPorMes({ contenidos }: { contenidos: Bloque<"contenidos"> }) {
  const { etiquetas, etiquetasCortas, series } = seriesActividadesPorMes(
    contenidos.actividadesPorMes,
  );
  const hayActividades = contenidos.actividadesPorMes.some(
    (fila) => fila.cursos > 0 || fila.eventos > 0,
  );
  return (
    <TarjetaGrafico
      id="actividades-por-mes"
      titulo="Actividades por mes"
      descripcion="Cursos y eventos publicados, próximos 12 meses."
    >
      {etiquetas.length > 0 && hayActividades ? (
        <GraficoArea
          titulo="Cursos y eventos por mes"
          etiquetas={etiquetas}
          etiquetasCortas={etiquetasCortas}
          series={series}
          cadaCuanto={4}
        />
      ) : (
        <SinFilas>No hay actividades publicadas en los próximos 12 meses.</SinFilas>
      )}
    </TarjetaGrafico>
  );
}

function SeccionUsuarios({ usuarios }: { usuarios: Bloque<"usuarios"> }) {
  const pendientes = usuarios.porEstado.pendiente ?? 0;
  return (
    <TarjetaGrafico
      id="usuarios"
      titulo="Usuarios de la institución"
      descripcion={`${formatearNumero(usuarios.total)} registros según su estado de validación.`}
      accion={
        <Link
          href="/panel/usuarios"
          className="inline-flex min-h-12 items-center rounded-full border border-border px-5 font-bold text-primary transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Gestionar usuarios
        </Link>
      }
    >
      {pendientes > 0 ? (
        <p className="rounded-2xl border border-advertencia/40 bg-advertencia-fondo px-4 py-3 text-lg">
          <span className="cifra font-bold">{formatearNumero(pendientes)}</span>{" "}
          {pendientes === 1 ? "registro pendiente" : "registros pendientes"} de validar.
        </p>
      ) : (
        <p className="text-lg">Sin registros pendientes de validar.</p>
      )}
      <ul aria-label="Usuarios por estado de registro" className="flex flex-col gap-3">
        {ESTADOS_REGISTRO.map((estado) => (
          <li key={estado} className="flex items-center justify-between gap-3">
            <EstadoRegistroInsignia estado={estado} />
            <span className="cifra text-lg font-bold">
              {formatearNumero(usuarios.porEstado[estado] ?? 0)}
            </span>
          </li>
        ))}
      </ul>
    </TarjetaGrafico>
  );
}

function SeccionActividad({ actividad }: { actividad: Bloque<"actividad"> }) {
  const serie = seriePorDia(actividad.porDia);
  const recientes = recientesVisibles(actividad.recientes);
  const hayMovimientos = actividad.porDia.some((fila) => fila.cantidad > 0);

  return (
    <TarjetaGrafico
      id="actividad"
      titulo="Actividad de los últimos 30 días"
      descripcion="Escrituras exitosas registradas en el panel."
      className="lg:col-span-2"
    >
      <div className="grid gap-6 xl:grid-cols-2">
        {serie.etiquetas.length > 0 && hayMovimientos ? (
          <GraficoArea
            titulo="Movimientos por día, últimos 30 días"
            etiquetas={serie.etiquetas}
            etiquetasCortas={serie.etiquetasCortas}
            series={[{ nombre: "Movimientos", color: "var(--grafico-1)", valores: serie.valores }]}
            cadaCuanto={5}
          />
        ) : (
          <SinFilas>Sin movimientos registrados en los últimos 30 días.</SinFilas>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-lg font-bold">Movimientos recientes</h3>
          {recientes.length > 0 ? (
            <ul aria-label="Movimientos recientes" className="flex flex-col divide-y divide-border">
              {recientes.map((movimiento) => (
                <li key={movimiento.id} className="flex flex-col gap-0.5 py-3">
                  <p className="text-base">
                    <span className="font-bold">{movimiento.accion}</span>
                    {movimiento.recursoTipo ? (
                      <span className="text-muted-foreground"> · {movimiento.recursoTipo}</span>
                    ) : null}
                  </p>
                  <time
                    dateTime={movimiento.ocurridoEn}
                    className="text-base text-muted-foreground"
                  >
                    {formatearFechaHora(movimiento.ocurridoEn)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <SinFilas>No hay movimientos recientes para mostrar.</SinFilas>
          )}
        </div>
      </div>
    </TarjetaGrafico>
  );
}
