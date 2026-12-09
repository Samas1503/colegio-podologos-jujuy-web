"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Enlace lateral con `aria-current` y marca visible del ítem activo (no solo color). */
export function EnlaceDeZona({
  href,
  etiqueta,
  raiz,
}: {
  href: string;
  etiqueta: string;
  raiz: string;
}) {
  const ruta = usePathname();
  const activo = href === raiz ? ruta === href : ruta === href || ruta.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={cn(
        "flex min-h-12 items-center justify-between gap-2 rounded-lg border-l-4 px-3 text-lg font-semibold text-inherit underline-offset-4 transition-colors hover:bg-sidebar-accent hover:underline",
        activo ? "border-oro bg-sidebar-accent" : "border-transparent",
      )}
    >
      {etiqueta}
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 opacity-80" />
    </Link>
  );
}
