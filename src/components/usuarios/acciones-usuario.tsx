"use client";

import { useId, useState, useTransition } from "react";
import type { UsuarioInstitucion } from "@/lib/api/tipos";
import { ETIQUETA_ROL } from "@/lib/auth/roles";
import {
  asignarRolUsuario,
  rechazarRegistroUsuario,
  retirarRolUsuario,
  validarRegistroUsuario,
  type ResultadoAccionUsuario,
} from "@/app/(panel)/panel/usuarios/acciones";
import {
  rolesDisponiblesParaAsignar,
  rolesRetirables,
  type RolAsignable,
} from "@/components/usuarios/dominio";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Dialogo =
  | { tipo: "validar" }
  | { tipo: "rechazar" }
  | { tipo: "retirar"; rol: RolAsignable }
  | null;

type Aviso = { texto: string; error: boolean } | null;

/**
 * Acciones del registro y de roles de una cuenta. La página ya exigió `usuarios.validar`;
 * las actions vuelven a validar permisos y el backend decide.
 */
export function AccionesUsuario({
  usuario,
  esPropia,
  puedeAsignarRoles,
}: {
  usuario: UsuarioInstitucion;
  esPropia: boolean;
  puedeAsignarRoles: boolean;
}) {
  const idRol = useId();
  const idMotivo = useId();
  const faltantes = rolesDisponiblesParaAsignar(usuario.roles);
  const retirables = rolesRetirables(usuario.roles);
  const [rolElegido, setRolElegido] = useState<RolAsignable>(faltantes[0] ?? "tesoreria");
  const rolEfectivo = faltantes.includes(rolElegido) ? rolElegido : (faltantes[0] ?? null);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [motivo, setMotivo] = useState("");
  const [aviso, setAviso] = useState<Aviso>(null);
  const [pendiente, iniciar] = useTransition();

  function ejecutar(accion: () => Promise<ResultadoAccionUsuario>, exito: string) {
    iniciar(async () => {
      const resultado = await accion();
      setDialogo(null);
      setAviso(
        resultado.ok ? { texto: exito, error: false } : { texto: resultado.mensaje, error: true },
      );
    });
  }

  function abrir(nuevo: Exclude<Dialogo, null>) {
    setMotivo("");
    setAviso(null);
    setDialogo(nuevo);
  }

  function asignar() {
    if (!rolEfectivo) return;
    ejecutar(
      () => asignarRolUsuario(usuario.id, rolEfectivo),
      `Rol «${ETIQUETA_ROL[rolEfectivo]}» asignado.`,
    );
  }

  function confirmarDialogo() {
    if (!dialogo) return;
    if (dialogo.tipo === "validar") {
      ejecutar(() => validarRegistroUsuario(usuario.id), "Registro validado.");
    } else if (dialogo.tipo === "rechazar") {
      ejecutar(() => rechazarRegistroUsuario(usuario.id, motivo), "Registro rechazado.");
    } else {
      ejecutar(
        () => retirarRolUsuario(usuario.id, dialogo.rol),
        `Rol «${ETIQUETA_ROL[dialogo.rol]}» retirado.`,
      );
    }
  }

  const tituloDialogo =
    dialogo?.tipo === "validar"
      ? "Validar registro"
      : dialogo?.tipo === "rechazar"
        ? "Rechazar registro"
        : "Retirar rol";
  const textoConfirmacion =
    dialogo?.tipo === "validar"
      ? "Confirmar validación"
      : dialogo?.tipo === "rechazar"
        ? "Confirmar rechazo"
        : "Confirmar retiro";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {usuario.estadoRegistro === "pendiente" ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button type="button" onClick={() => abrir({ tipo: "validar" })} disabled={pendiente}>
            Validar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => abrir({ tipo: "rechazar" })}
            disabled={pendiente}
          >
            Rechazar
          </Button>
        </div>
      ) : null}

      {usuario.estadoRegistro === "validado" && esPropia && puedeAsignarRoles ? (
        <p className="text-lg text-muted-foreground">No puede cambiar sus propios roles.</p>
      ) : null}

      {usuario.estadoRegistro === "validado" && !esPropia && puedeAsignarRoles ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 xl:flex-row xl:items-end">
            <div className="flex min-w-52 flex-col gap-2">
              <Label htmlFor={idRol}>Rol para asignar</Label>
              <select
                id={idRol}
                value={rolEfectivo ?? ""}
                onChange={(evento) => setRolElegido(evento.target.value as RolAsignable)}
                disabled={pendiente || faltantes.length === 0}
                className="h-12 w-full rounded-lg border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {faltantes.length === 0 ? <option value="">Sin roles disponibles</option> : null}
                {faltantes.map((rol) => (
                  <option key={rol} value={rol}>
                    {ETIQUETA_ROL[rol]}
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={asignar}
              disabled={pendiente || !rolEfectivo}
            >
              Asignar rol
            </Button>
          </div>

          {retirables.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-base font-bold">Retirar un rol</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {retirables.map((rol) => (
                  <Button
                    key={rol}
                    type="button"
                    variant="outline"
                    onClick={() => abrir({ tipo: "retirar", rol })}
                    disabled={pendiente}
                  >
                    Retirar {ETIQUETA_ROL[rol]}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <p
        aria-live="polite"
        className={cn(
          "text-lg font-bold",
          aviso?.error ? "text-error" : "text-exito",
          !aviso && "sr-only",
        )}
      >
        {aviso?.texto ?? ""}
      </p>

      <AlertDialog
        open={dialogo !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setDialogo(null);
        }}
      >
        {dialogo ? (
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tituloDialogo}</AlertDialogTitle>
              <AlertDialogDescription>
                {dialogo.tipo === "validar"
                  ? `Va a validar el registro de ${usuario.nombreVisible}. La cuenta podrá ingresar con los roles que se le asignen.`
                  : dialogo.tipo === "rechazar"
                    ? `Va a rechazar el registro de ${usuario.nombreVisible}. Puede escribir un motivo o dejar el campo vacío.`
                    : `Va a retirar el rol «${ETIQUETA_ROL[dialogo.rol]}» de ${usuario.nombreVisible}. El retiro queda registrado y el rol se puede volver a asignar.`}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {dialogo.tipo === "rechazar" ? (
              <div className="flex flex-col gap-2 text-left">
                <Label htmlFor={idMotivo}>Motivo (opcional)</Label>
                <textarea
                  id={idMotivo}
                  rows={3}
                  value={motivo}
                  onChange={(evento) => setMotivo(evento.target.value)}
                  className="min-h-24 w-full rounded-lg border border-input bg-card px-3.5 py-2 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
            ) : null}

            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <Button type="button" onClick={confirmarDialogo} disabled={pendiente}>
                {pendiente ? "Guardando…" : textoConfirmacion}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
    </div>
  );
}
