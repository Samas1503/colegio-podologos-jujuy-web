import { redirect } from "next/navigation";
import { hrefSitioPublico, primerParametro } from "@/lib/contenidos/sitio-publico";

/**
 * «Cursos y eventos» se unificó con «Portal» en la sección «Agenda de eventos»:
 * `/panel/sitio-publico?tipo=curso`. Redirección que conserva `eliminados`.
 */
export default async function Page(props: PageProps<"/panel/cursos">) {
  const params = await props.searchParams;
  redirect(hrefSitioPublico("curso", { eliminados: primerParametro(params.eliminados) === "1" }));
}
