"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { EnlaceNav } from "@/config/navegacion";

/**
 * Menú desplegable de la navegación pública hasta el punto xl (donde entra la
 * navegación completa). Es el único componente de cliente del marco público:
 * maneja abrir/cerrar. El botón va en la clave clara de la barra flotante y el
 * panel flota como tarjeta blanca.
 */
export function MenuMovil({
  enlaces,
  enlaceIngreso,
}: {
  enlaces: readonly EnlaceNav[];
  enlaceIngreso: EnlaceNav;
}) {
  const [abierto, setAbierto] = useState(false);

  const cerrar = () => setAbierto(false);

  return (
    <div className="relative xl:hidden">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls="menu-movil"
        onClick={() => setAbierto((valor) => !valor)}
        className="flex min-h-12 items-center gap-2 rounded-full border border-border bg-white/90 px-4 text-lg font-semibold text-foreground shadow-sm"
      >
        {abierto ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
        Menú
      </button>
      {abierto ? (
        <nav
          aria-label="Navegación principal"
          id="menu-movil"
          className="absolute top-full right-0 z-50 mt-2 w-72 rounded-2xl border border-border bg-white/95 p-3 shadow-2xl backdrop-blur-md"
        >
          <ul className="flex flex-col gap-1">
            {enlaces.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="flex min-h-12 items-center rounded-xl px-4 text-lg font-semibold text-foreground transition-colors hover:bg-muted"
                  onClick={cerrar}
                >
                  {enlace.etiqueta}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={enlaceIngreso.href}
                className="mt-1 flex min-h-12 items-center rounded-xl bg-primary px-4 text-lg font-bold text-primary-foreground"
                onClick={cerrar}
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
