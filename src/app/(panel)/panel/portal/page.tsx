import { redirect } from "next/navigation";
import { hrefSitioPublico, primerParametro } from "@/lib/contenidos/sitio-publico";

/**
 * «Portal» (autoridades y legislación) se unificó con «Cursos y eventos» en la
 * sección «Agenda de eventos»: `/panel/sitio-publico?tipo=autoridad`. Redirección que
 * conserva `eliminados`.
 */
export default async function Page(props: PageProps<"/panel/portal">) {
  const params = await props.searchParams;
  redirect(
    hrefSitioPublico("autoridad", { eliminados: primerParametro(params.eliminados) === "1" }),
  );
}
