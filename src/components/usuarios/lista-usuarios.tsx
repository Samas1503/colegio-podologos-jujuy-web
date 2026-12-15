import type { UsuarioInstitucion } from "@/lib/api/tipos";
import { ETIQUETA_ROL, type Rol } from "@/lib/auth/roles";
import { AccionesUsuario } from "@/components/usuarios/acciones-usuario";
import { EstadoRegistroInsignia } from "@/components/usuarios/estado-registro";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function RolesUsuario({ usuario }: { usuario: UsuarioInstitucion }) {
  if (usuario.roles.length === 0) {
    return <span className="text-muted-foreground">Sin roles asignados</span>;
  }
  return (
    <ul aria-label={`Roles de ${usuario.nombreVisible}`} className="flex flex-wrap gap-2">
      {usuario.roles.map((rol: Rol) => (
        <li
          key={rol}
          className="rounded-full border-acento-1-borde bg-acento-1-suave px-3 py-1 text-base font-bold whitespace-nowrap text-acento-1-texto"
        >
          {ETIQUETA_ROL[rol]}
        </li>
      ))}
    </ul>
  );
}

function TarjetaUsuario({
  usuario,
  sesionUserId,
  puedeAsignarRoles,
}: {
  usuario: UsuarioInstitucion;
  sesionUserId: string;
  puedeAsignarRoles: boolean;
}) {
  return (
    <li
      data-usuario-id={usuario.id}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="flex flex-col gap-1">
        <p className="text-xl font-bold break-words">{usuario.nombreVisible}</p>
        <p className="text-lg break-all text-muted-foreground">{usuario.email}</p>
      </div>
      <div>
        <EstadoRegistroInsignia estado={usuario.estadoRegistro} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-base font-bold">Roles</p>
        <RolesUsuario usuario={usuario} />
      </div>
      <AccionesUsuario
        usuario={usuario}
        esPropia={usuario.id === sesionUserId}
        puedeAsignarRoles={puedeAsignarRoles}
      />
    </li>
  );
}

/** Lista de cuentas: tarjetas en mobile y tabla desde md, con acciones por fila. */
export function ListaUsuarios({
  usuarios,
  sesionUserId,
  puedeAsignarRoles,
}: {
  usuarios: UsuarioInstitucion[];
  sesionUserId: string;
  puedeAsignarRoles: boolean;
}) {
  const contador =
    usuarios.length === 1 ? "Se muestra 1 usuario" : `Se muestran ${usuarios.length} usuarios`;

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-lg text-muted-foreground">
        {contador}
      </p>

      <ul aria-label="Lista de usuarios" className="flex flex-col gap-3 md:hidden">
        {usuarios.map((usuario) => (
          <TarjetaUsuario
            key={usuario.id}
            usuario={usuario}
            sesionUserId={sesionUserId}
            puedeAsignarRoles={puedeAsignarRoles}
          />
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <TableCaption className="sr-only">
            Usuarios con nombre, correo, estado del registro, roles y acciones.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Nombre</TableHead>
              <TableHead scope="col">Correo</TableHead>
              <TableHead scope="col">Estado del registro</TableHead>
              <TableHead scope="col">Roles</TableHead>
              <TableHead scope="col">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usuarios.map((usuario) => (
              <TableRow key={usuario.id} data-usuario-id={usuario.id}>
                <TableCell className="font-bold break-words">{usuario.nombreVisible}</TableCell>
                <TableCell className="break-all">{usuario.email}</TableCell>
                <TableCell>
                  <EstadoRegistroInsignia estado={usuario.estadoRegistro} />
                </TableCell>
                <TableCell>
                  <RolesUsuario usuario={usuario} />
                </TableCell>
                <TableCell className="min-w-72">
                  <AccionesUsuario
                    usuario={usuario}
                    esPropia={usuario.id === sesionUserId}
                    puedeAsignarRoles={puedeAsignarRoles}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
