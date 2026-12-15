"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Button, Drawer, Tooltip } from "@heroui/react";
import { ChevronsLeft, ChevronsRight, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { SITIO } from "@/config/sitio";
import { SelectorTema } from "@/components/tema/selector-tema";

type ContextoBarra = {
  contraida: boolean;
  alNavegar?: () => void;
};

const BarraLateralContexto = createContext<ContextoBarra>({ contraida: false });

/** Estado de la barra lateral para los ítems: colapsada en escritorio o dentro del cajón móvil. */
export function useBarraLateral() {
  return useContext(BarraLateralContexto);
}

function BotonContraer({ contraida, alAlternar }: { contraida: boolean; alAlternar: () => void }) {
  const etiqueta = contraida ? "Desplegar barra lateral" : "Contraer barra lateral";
  return (
    <Tooltip delay={150} closeDelay={0}>
      <Button
        isIconOnly
        variant="ghost"
        aria-label={etiqueta}
        aria-expanded={!contraida}
        aria-controls="barra-lateral"
        onPress={alAlternar}
        className="size-12 min-w-12 rounded-full text-white/80 hover:bg-white/10 hover:text-white"
      >
        {contraida ? (
          <ChevronsRight aria-hidden="true" className="size-5" />
        ) : (
          <ChevronsLeft aria-hidden="true" className="size-5" />
        )}
      </Button>
      <Tooltip.Content placement="right" offset={14} showArrow className="text-base font-semibold">
        <Tooltip.Arrow />
        {etiqueta}
      </Tooltip.Content>
    </Tooltip>
  );
}

/**
 * Barra lateral fija de las zonas privadas: en escritorio un riel oscuro pegado al borde
 * izquierdo (contraíble a solo íconos); en móvil un encabezado con botón «Menú» que abre
 * un Drawer a la izquierda. No lee la ruta: los ítems activos los resuelve `MenuBarraActivo`.
 */
export function BarraLateral({
  titulo,
  menu,
  usuario,
}: {
  titulo: string;
  menu: ReactNode;
  usuario: ReactNode;
}) {
  const [contraida, setContraida] = useState(false);
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <aside
        id="barra-lateral"
        aria-label="Barra lateral"
        data-contraida={contraida}
        className={cn(
          "superficie-oscura group/barra sticky top-0 z-20 hidden h-dvh shrink-0 self-start flex-col overflow-hidden border-r border-white/10 bg-linear-to-b from-verde-800 to-verde-900 text-white transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] print:hidden lg:flex",
          contraida ? "w-20" : "w-80",
        )}
      >
        <BarraLateralContexto.Provider value={{ contraida }}>
          <div
            className={cn(
              "flex min-h-20 items-center gap-3 border-b border-white/10 px-4 py-4",
              contraida && "justify-center px-0",
            )}
          >
            {contraida ? (
              <BotonContraer contraida={contraida} alAlternar={() => setContraida(false)} />
            ) : (
              <>
                <ImagenLogo archivo="insignia" prioridad className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold leading-tight">{SITIO.nombreCorto}</p>
                  <p className="text-sm font-semibold text-oro">{titulo}</p>
                </div>
                <BotonContraer contraida={contraida} alAlternar={() => setContraida(true)} />
              </>
            )}
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 py-5">
            {menu}
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 p-3">
            <div className="group-data-[contraida=true]/barra:hidden">
              <SelectorTema variante="barra" ubicacion="right bottom" />
            </div>
            <div className="hidden justify-center group-data-[contraida=true]/barra:flex">
              <SelectorTema variante="barra-compacta" ubicacion="right bottom" />
            </div>
            {usuario}
          </div>
        </BarraLateralContexto.Provider>
      </aside>

      <header className="superficie-oscura sticky top-0 z-30 flex h-16 items-center gap-3 border-b-2 border-oro bg-verde-800 px-3 text-white lg:hidden print:hidden">
        <Button
          variant="ghost"
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          aria-expanded={abierto}
          onPress={() => setAbierto(true)}
          className="h-12 min-w-12 gap-2 rounded-full px-3 text-lg font-semibold text-white hover:bg-white/10"
        >
          <Menu aria-hidden="true" className="size-6" />
          Menú
        </Button>
        <ImagenLogo archivo="insignia" prioridad className="size-9" />
        <p className="min-w-0 truncate text-lg font-bold">{titulo}</p>
      </header>

      <Drawer.Backdrop isOpen={abierto} onOpenChange={setAbierto} variant="blur">
        <Drawer.Content placement="left">
          <Drawer.Dialog className="superficie-oscura bg-linear-to-b from-verde-800 to-verde-900 p-0 text-white">
            <BarraLateralContexto.Provider
              value={{ contraida: false, alNavegar: () => setAbierto(false) }}
            >
              <div className="flex h-full flex-col">
                <div className="flex min-h-20 items-center gap-3 border-b border-white/10 px-4 py-4">
                  <ImagenLogo archivo="insignia" prioridad className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-tight">{SITIO.nombreCorto}</p>
                    <Drawer.Heading className="text-sm font-semibold text-oro">
                      {titulo}
                    </Drawer.Heading>
                  </div>
                  <Drawer.CloseTrigger
                    aria-label="Cerrar menú"
                    className="static size-12 min-w-12 rounded-full bg-white/10 text-white hover:bg-white/20 [&_svg]:size-5 [&_svg]:text-white"
                  />
                </div>
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 py-5">
                  {menu}
                </div>
                <div className="flex flex-col gap-2 border-t border-white/10 p-3">
                  <SelectorTema variante="barra" />
                  {usuario}
                </div>
              </div>
            </BarraLateralContexto.Provider>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </>
  );
}
