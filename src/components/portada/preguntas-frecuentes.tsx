import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { EncabezadoSeccion } from "@/components/portada/encabezado-seccion";
import { URL_REQUISITOS_PDF } from "@/config/requisitos-matriculacion";
import { SITIO } from "@/config/sitio";

type Pregunta = {
  pregunta: string;
  respuesta: React.ReactNode;
  /** Versión en texto plano de la respuesta para el JSON-LD (FAQPage). */
  respuestaTexto: string;
};

const CLASE_ENLACE = "font-semibold text-primary underline underline-offset-4";

const PREGUNTAS: Pregunta[] = [
  {
    pregunta: "¿Cómo sé si un profesional está habilitado?",
    respuesta: (
      <>
        Escanee el código QR de su credencial con la cámara del teléfono o búsquelo en el{" "}
        <Link href="/padron" className={CLASE_ENLACE}>
          padrón público
        </Link>{" "}
        de profesionales habilitados.
      </>
    ),
    respuestaTexto:
      "Escanee el código QR de su credencial con la cámara del teléfono o búsquelo en el padrón público de profesionales habilitados.",
  },
  {
    pregunta: "¿Qué datos muestra la verificación?",
    respuesta: (
      <>
        La verificación muestra solo cuatro datos: el nombre del profesional, su número de
        matrícula, si está habilitado para ejercer y el nombre del Colegio. Ningún otro dato
        personal se publica.
      </>
    ),
    respuestaTexto:
      "La verificación muestra solo cuatro datos: el nombre del profesional, su número de matrícula, si está habilitado para ejercer y el nombre del Colegio. Ningún otro dato personal se publica.",
  },
  {
    pregunta: "¿Qué es el Colegio de Podólogos?",
    respuesta: (
      <>
        Es el organismo que regula el ejercicio de la podología en la provincia de Jujuy, creado en
        el marco de la {SITIO.ley}. Conozca a sus{" "}
        <Link href="/autoridades" className={CLASE_ENLACE}>
          autoridades
        </Link>{" "}
        y la{" "}
        <Link href="/legislacion" className={CLASE_ENLACE}>
          legislación
        </Link>{" "}
        que ordena el ejercicio.
      </>
    ),
    respuestaTexto:
      "Es el organismo que regula el ejercicio de la podología en la provincia de Jujuy, creado en el marco de la Ley 5784/18.",
  },
  {
    pregunta: "¿Cómo me matriculo?",
    respuesta: (
      <>
        Los requisitos vigentes están publicados en el{" "}
        <a href={URL_REQUISITOS_PDF} className={CLASE_ENLACE}>
          documento de requisitos de matriculación (PDF)
        </a>
        . Para cualquier consulta escríbanos a{" "}
        <a href={`mailto:${SITIO.contacto.email}`} className={CLASE_ENLACE}>
          {SITIO.contacto.email}
        </a>{" "}
        o llame al{" "}
        <a href={`tel:+54${SITIO.contacto.telefono.replaceAll(" ", "")}`} className={CLASE_ENLACE}>
          {SITIO.contacto.telefono}
        </a>
        .
      </>
    ),
    respuestaTexto:
      "Los requisitos vigentes están publicados en el documento de requisitos de matriculación del sitio. Para consultas se puede escribir al correo oficial del Colegio.",
  },
  {
    pregunta: "¿Los cursos son solo para matriculados de Jujuy?",
    respuesta: (
      <>
        No. Varias actividades del{" "}
        <Link href="/cursos" className={CLASE_ENLACE}>
          calendario de cursos
        </Link>{" "}
        están abiertas a profesionales matriculados de otras provincias: cada publicación lo indica
        con la insignia «Abierto a otras provincias».
      </>
    ),
    respuestaTexto:
      "No. Varias actividades están abiertas a profesionales matriculados de otras provincias: cada publicación lo indica con la insignia «Abierto a otras provincias».",
  },
  {
    pregunta: "¿Necesito una cuenta para verificar una credencial?",
    respuesta: (
      <>
        No. La{" "}
        <Link href="/verificar" className={CLASE_ENLACE}>
          verificación de matrícula
        </Link>{" "}
        es gratuita, anónima y no pide ingresar al portal ni registrarse.
      </>
    ),
    respuestaTexto:
      "No. La verificación de matrícula es gratuita, anónima y no pide ingresar al portal ni registrarse.",
  },
];

/** JSON-LD FAQPage: mismas preguntas y respuestas en texto plano. */
function datosFaq() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PREGUNTAS.map((p) => ({
      "@type": "Question",
      name: p.pregunta,
      acceptedAnswer: { "@type": "Answer", text: p.respuestaTexto },
    })),
  };
}

function ItemFaq({ pregunta, respuesta }: Pregunta) {
  return (
    <details
      name="preguntas-frecuentes"
      className="group rounded-2xl border border-border bg-card shadow-sm transition-shadow open:shadow-md"
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg font-bold select-none [&::-webkit-details-marker]:hidden">
        {pregunta}
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 [details[open]_&]:rotate-180"
        />
      </summary>
      <div className="px-5 pb-5 text-base leading-relaxed text-muted-foreground">{respuesta}</div>
    </details>
  );
}

/**
 * Acordeón de preguntas frecuentes con <details>/<summary> nativos: funciona sin
 * JavaScript y es accesible de fábrica. `name` los hace excluyentes donde el
 * navegador lo soporta (mejora progresiva).
 */
export function PreguntasFrecuentes() {
  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosFaq()).replace(/</g, "\\u003c"),
        }}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
        <div>
          <EncabezadoSeccion
            rotulo="Consultas"
            titulo="Preguntas frecuentes"
            descripcion="Lo que más se consulta sobre la matrícula, la verificación de credenciales y las actividades del Colegio."
            acento={3}
          />
        </div>
        <div className="flex flex-col gap-3">
          {PREGUNTAS.map((p) => (
            <ItemFaq key={p.pregunta} {...p} />
          ))}
        </div>
      </div>
    </section>
  );
}
