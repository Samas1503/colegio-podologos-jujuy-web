"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ContenedorBarraZona({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [abierta, setAbierta] = useState(true);
  return (
    <aside
      className={cn(
        "z-20 shrink-0 rounded-2xl bg-sidebar text-sidebar-foreground shadow-xl shadow-verde-950/10 transition-all duration-300 print:hidden lg:sticky lg:top-6 lg:self-start",
        abierta ? "w-full lg:w-80" : "w-full lg:w-16",
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-3">
        {abierta ? <p className="px-1 text-base font-bold text-oro">{titulo}</p> : null}
        <button
          type="button"
          aria-expanded={abierta}
          aria-label={abierta ? "Contraer barra lateral" : "Desplegar barra lateral"}
          onClick={() => setAbierta((valor) => !valor)}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
        >
          {abierta ? <PanelLeftClose className="size-5" /> : <PanelLeftOpen className="size-5" />}
        </button>
      </div>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          abierta
            ? "max-h-[calc(100vh-8rem)] opacity-100"
            : "max-h-0 opacity-0 lg:max-h-[calc(100vh-8rem)] lg:opacity-100",
        )}
      >
        {abierta ? (
          children
        ) : (
          <div aria-hidden="true" className="hidden lg:block h-[calc(100vh-10rem)]" />
        )}
      </div>
    </aside>
  );
}
