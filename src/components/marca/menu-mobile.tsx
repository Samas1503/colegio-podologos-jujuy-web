"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { EnlaceNav } from "@/config/navegacion";

/**
 * Menú desplegable de la navegación pública en pantallas chicas.
 * Es el único componente de cliente del marco público: maneja abrir/cerrar.
 */
export function MenuMovil({
  enlaces,
  enlaceIngreso,
}: {
  enlaces: readonly EnlaceNav[];
  enlaceIngreso: EnlaceNav;
}) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls="menu-movil"
        onClick={() => setAbierto((valor) => !valor)}
        className="flex min-h-12 items-center gap-2 rounded-lg border border-oro px-4 text-lg font-semibold text-white"
      >
        {abierto ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
        Menú
      </button>
      {abierto ? (
        <nav aria-label="Navegación principal" id="menu-movil" className="pt-3">
          <ul className="flex flex-col gap-1">
            {enlaces.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="flex min-h-12 items-center rounded-lg px-3 text-lg font-semibold text-white underline-offset-4 hover:underline"
                  onClick={() => setAbierto(false)}
                >
                  {enlace.etiqueta}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={enlaceIngreso.href}
                className="mt-2 flex min-h-12 items-center rounded-lg bg-oro px-4 text-lg font-bold text-verde-950"
                onClick={() => setAbierto(false)}
              >
                {enlaceIngreso.etiqueta}
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
