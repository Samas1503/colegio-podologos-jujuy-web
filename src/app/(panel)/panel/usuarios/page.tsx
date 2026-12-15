import type { Metadata } from "next";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { EstadoRegistro, Pagina, UsuarioInstitucion } from "@/lib/api/tipos";
import { tienePermiso } from "@/lib/auth/permisos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { hrefUsuarios, leerEstadoRegistro } from "@/components/usuarios/dominio";
import { EsqueletoUsuarios } from "@/components/usuarios/esqueleto-usuarios";
import { FiltroEstadoUsuarios } from "@/components/usuarios/filtro-estado";
import { ListaUsuarios } from "@/components/usuarios/lista-usuarios";

export const metadata: Metadata = {
  title: "Usuarios de la institución",
};

type SearchParams = PageProps<"/panel/usuarios">["searchParams"];

export default function Page(props: PageProps<"/panel/usuarios">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Usuarios de la institución</h1>
      <Suspense fallback={<EsqueletoUsuarios />}>
        <ZonaUsuarios searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function ZonaUsuarios({ searchParams }: { searchParams: SearchParams }) {
  const estado = leerEstadoRegistro((await searchParams).estadoRegistro);
  // La clave reinicia el boundary al cambiar de pestaña: se vuelve a ver el skeleton.
  return (
    <Suspense key={estado} fallback={<EsqueletoUsuarios />}>
      <ContenidoUsuarios estado={estado} />
    </Suspense>
  );
}

const VACIO: Record<EstadoRegistro, { titulo: string; descripcion: string }> = {
  pendiente: {
    titulo: "Sin registros pendientes",
    descripcion: "No hay registros pendientes de validar.",
  },
  validado: {
    titulo: "Sin usuarios validados",
    descripcion: "No hay usuarios validados en la institución.",
  },
  rechazado: {
    titulo: "Sin registros rechazados",
    descripcion: "No hay registros rechazados en la institución.",
  },
};

async function ContenidoUsuarios({ estado }: { estado: EstadoRegistro }) {
  const volver = hrefUsuarios(estado);
  const acceso = await requerirPermiso("usuarios.leer", volver);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let pagina: Pagina<UsuarioInstitucion> | null = null;
  let error: unknown = null;
  try {
    pagina = await apiServidor().listUsuarios({ estadoRegistro: estado, limite: 100 });
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <FiltroEstadoUsuarios estadoActual={estado} />
      {error ? (
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar los usuarios. Revise su conexión e intente de nuevo."
          volver={volver}
        />
      ) : pagina && pagina.datos.length === 0 ? (
        <EstadoVacio titulo={VACIO[estado].titulo} descripcion={VACIO[estado].descripcion} />
      ) : pagina ? (
        <ListaUsuarios
          usuarios={pagina.datos}
          sesionUserId={acceso.sesion.userId}
          puedeAsignarRoles={tienePermiso(acceso.sesion, "roles.asignar")}
        />
      ) : null}
    </div>
  );
}
