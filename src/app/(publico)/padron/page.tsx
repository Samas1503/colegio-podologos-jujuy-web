import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { padronPublico } from "@/lib/api/publico-servidor";
import type { Pagina, PadronItem } from "@/lib/api/tipos";
import { hrefPadron, leerFiltrosPadron, type FiltrosLeidosPadron } from "@/lib/padron/filtros";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ListaPadron } from "@/components/padron/lista-padron";
import { EsqueletoPadron } from "@/components/padron/esqueleto-padron";
import { Button } from "@/components/ui/button";
import { AVISO_PADRON } from "@/lib/verificacion/aviso-publico";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Profesionales habilitados",
  description:
    "Listado público de podólogas y podólogos con matrícula habilitada en el Colegio de Podólogos de la Provincia de Jujuy.",
  // P-33: el padrón queda noindex por defecto.
  robots: { index: false },
};

type SearchParams = PageProps<"/padron">["searchParams"];

export default function Page(props: PageProps<"/padron">) {
  return (
    <div className="tarjeta-flotante flex flex-col gap-6 p-5 md:p-8">
      <header className="flex max-w-3xl flex-col gap-3">
        <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
          Padrón público
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
          Profesionales habilitados
        </h1>
        <p className="text-lg text-muted-foreground">
          Listado público de podólogas y podólogos con matrícula habilitada en el Colegio. Solo se
          publican el nombre y la matrícula.
        </p>
        <p className="rounded-2xl border border-border bg-card px-4 py-3 text-base">
          {AVISO_PADRON}{" "}
          <Link
            href="/verificar"
            className="rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Verificar una credencial
          </Link>
        </p>
      </header>
      <Suspense fallback={<EsqueletoPadron />}>
        <ZonaPadron searchParams={props.searchParams} />
      </Suspense>
      <p className="text-base text-muted-foreground">
        Para confirmar la habilitación de una credencial, escanee su código QR o{" "}
        <Link
          href="/verificar"
          className="rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          verifique la credencial en línea
        </Link>
        .
      </p>
    </div>
  );
}

async function ZonaPadron({ searchParams }: { searchParams: SearchParams }) {
  const filtros = leerFiltrosPadron(await searchParams);
  // La clave reinicia el boundary al cambiar los filtros: se vuelve a ver el skeleton.
  return (
    <Suspense key={hrefPadron(filtros)} fallback={<EsqueletoPadron />}>
      <ContenidoPadron filtros={filtros} />
    </Suspense>
  );
}

function FormularioBusqueda({
  filtros,
  hayFiltros,
}: {
  filtros: FiltrosLeidosPadron;
  hayFiltros: boolean;
}) {
  return (
    <form
      action="/padron"
      method="get"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-end"
    >
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="busqueda-padron">Buscar por nombre o matrícula</Label>
        <Input
          id="busqueda-padron"
          type="search"
          name="q"
          defaultValue={filtros.q ?? ""}
          autoComplete="off"
          enterKeyHint="search"
          aria-invalid={filtros.errorQ ? true : undefined}
          aria-describedby={filtros.errorQ ? "error-busqueda-padron" : undefined}
        />
        {filtros.errorQ ? (
          <p id="error-busqueda-padron" className="text-base text-error">
            {filtros.errorQ}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 md:w-64">
        <Label htmlFor="matricula-padron">Matrícula exacta</Label>
        <Input
          id="matricula-padron"
          type="text"
          name="matricula"
          defaultValue={filtros.matricula ?? ""}
          autoComplete="off"
          enterKeyHint="search"
          aria-invalid={filtros.errorMatricula ? true : undefined}
          aria-describedby={filtros.errorMatricula ? "error-matricula-padron" : undefined}
        />
        {filtros.errorMatricula ? (
          <p id="error-matricula-padron" className="text-base text-error">
            {filtros.errorMatricula}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Buscar</Button>
        {hayFiltros ? (
          <Button asChild variant="outline">
            <Link href="/padron">Limpiar</Link>
          </Button>
        ) : null}
      </div>
    </form>
  );
}

async function ContenidoPadron({ filtros }: { filtros: FiltrosLeidosPadron }) {
  const hayFiltros = Boolean(filtros.q || filtros.matricula);

  let pagina: Pagina<PadronItem> | null = null;
  let error: unknown = null;
  try {
    pagina = await padronPublico({ q: filtros.q, matricula: filtros.matricula, limite: 100 });
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <FormularioBusqueda filtros={filtros} hayFiltros={hayFiltros} />
      {error ? (
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar el padrón. Intente de nuevo en unos minutos."
        />
      ) : pagina && pagina.datos.length === 0 ? (
        hayFiltros ? (
          <EstadoVacio
            titulo="Sin resultados"
            descripcion={
              <>
                No encontramos profesionales habilitados con esa búsqueda. Si busca una matrícula,
                verifique que esté escrita igual que en la credencial.
              </>
            }
            accion={
              <Button asChild variant="outline">
                <Link href="/padron">Limpiar</Link>
              </Button>
            }
          />
        ) : (
          <EstadoVacio
            titulo="Padrón vacío"
            descripcion="Todavía no hay profesionales publicados en el padrón."
          />
        )
      ) : pagina ? (
        <ListaPadron paginaInicial={pagina} q={filtros.q} matricula={filtros.matricula} />
      ) : null}
    </div>
  );
}
