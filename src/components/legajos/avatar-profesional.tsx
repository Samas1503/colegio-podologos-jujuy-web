import { Avatar } from "@heroui/react";
import { cn } from "@/lib/utils";

// Sin "use client" ni imports server-only: la lista (cliente), la ficha y la
// credencial (servidor) usan el mismo componente, como el resto de las piezas
// del legajo. El Avatar de HeroUI ya trae su propia directiva de cliente.

type TamanoAvatar = "sm" | "md" | "lg" | "xl";

const TAMANO: Record<TamanoAvatar, string> = {
  sm: "size-8",
  md: "size-10",
  lg: "size-16",
  xl: "size-32",
};

const TAMANO_TEXTO: Record<TamanoAvatar, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-2xl",
  xl: "text-5xl",
};

/** Iniciales de la primera y la última palabra del nombre («Ana Ejemplo» → «AE»). */
function inicialesDe(nombre: string) {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const primera = palabras[0]?.[0] ?? "";
  const ultima = palabras.length > 1 ? (palabras[palabras.length - 1]?.[0] ?? "") : "";
  return (primera + ultima).toUpperCase() || "?";
}

/**
 * Foto o iniciales del profesional. Es decorativa (va envuelta en `aria-hidden`):
 * el nombre siempre está escrito al lado. `fotoUrl` apunta al proxy autenticado
 * `/api/archivos/{id}/contenido`; sin foto se ven las iniciales.
 */
export function AvatarProfesional({
  nombre,
  fotoUrl,
  tamano = "md",
  className,
}: {
  nombre: string;
  fotoUrl?: string | null;
  tamano?: TamanoAvatar;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0">
      <Avatar className={cn(TAMANO[tamano], className)}>
        {fotoUrl ? <Avatar.Image src={fotoUrl} alt="" /> : null}
        <Avatar.Fallback
          className={cn("bg-acento-1-suave font-bold text-acento-1-texto", TAMANO_TEXTO[tamano])}
        >
          {inicialesDe(nombre)}
        </Avatar.Fallback>
      </Avatar>
    </span>
  );
}
