import Link from "next/link";
import type { EnlaceNav } from "@/config/navegacion";

export function ListaDeEnlaces({
  enlaces,
  etiqueta,
  orientacion = "vertical",
}: {
  enlaces: readonly EnlaceNav[];
  etiqueta: string;
  orientacion?: "vertical" | "horizontal";
}) {
  const claseLista =
    orientacion === "horizontal"
      ? "flex flex-col gap-2 sm:flex-row sm:flex-wrap"
      : "flex flex-col gap-2";

  return (
    <nav aria-label={etiqueta}>
      <ul className={claseLista}>
        {enlaces.map((enlace) => (
          <li key={enlace.href}>
            <Link
              href={enlace.href}
              className="flex min-h-12 items-center rounded-full px-4 text-lg font-semibold text-inherit underline-offset-4 hover:underline"
            >
              {enlace.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
