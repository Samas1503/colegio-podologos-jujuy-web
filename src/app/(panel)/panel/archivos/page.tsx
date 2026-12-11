import { redirect } from "next/navigation";

/**
 * La sección «Archivos» se integró a la ficha de cada legajo (sección «Archivos
 * del legajo»). Esta página queda como redirección al listado de legajos.
 */
export default function Page() {
  redirect("/panel/legajos");
}
