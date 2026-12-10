"use client";

import { Avatar } from "@heroui/react";
import { BotonSalir } from "@/components/auth/boton-salir";

/** Iniciales del primer rol: primeras letras de hasta dos palabras de más de dos letras. */
function inicialesDe(rol: string) {
  const letras = rol
    .split(/\s+/)
    .filter((palabra) => palabra.length > 2)
    .slice(0, 2)
    .map((palabra) => palabra[0]?.toUpperCase() ?? "");
  return letras.join("") || "U";
}

function capitalizar(texto: string) {
  return texto.length > 0 ? texto[0]!.toUpperCase() + texto.slice(1) : texto;
}

/**
 * Bloque de sesión al pie del riel: avatar con iniciales, roles e institución, y salida.
 * Las dos variantes (expandida y contraída) se renderizan siempre y las oculta el CSS
 * según `data-contraida` del riel: el contenido rehidrata dentro de Suspense sin
 * desajustes de marcado cuando el estado persiste entre navegaciones.
 */
export function UsuarioBarra({
  roles,
  institucion,
}: {
  roles: readonly string[];
  institucion: string;
}) {
  const rol = capitalizar(roles.join(" · "));
  const iniciales = inicialesDe(roles[0] ?? "");

  const avatar = (
    <span aria-hidden="true">
      <Avatar className="size-11 shrink-0">
        <Avatar.Fallback className="bg-oro text-base font-bold text-verde-950">
          {iniciales}
        </Avatar.Fallback>
      </Avatar>
    </span>
  );

  return (
    <div>
      <div className="hidden flex-col items-center gap-3 group-data-[contraida=true]/barra:flex">
        {avatar}
        <div className="sr-only">
          <p>{rol}</p>
          <p>{institucion}</p>
        </div>
        <BotonSalir compacto />
      </div>
      <div className="group-data-[contraida=true]/barra:hidden">
        <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-3 ring-1 ring-white/10">
          {avatar}
          <div className="min-w-0">
            <p className="truncate text-base font-bold">{rol}</p>
            <p className="line-clamp-2 text-sm text-white/70">{institucion}</p>
          </div>
        </div>
        <div className="mt-2">
          <BotonSalir compacto={false} />
        </div>
      </div>
    </div>
  );
}
