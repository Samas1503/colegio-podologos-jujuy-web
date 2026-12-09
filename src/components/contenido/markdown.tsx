import Markdown, { type Components } from "react-markdown";
import { cn } from "@/lib/utils";

/** Solo enlaces http(s), mailto y rutas internas. Todo lo demás (javascript:, data:...) se descarta. */
export function urlSegura(url: string) {
  const limpia = url.trim();
  if (limpia.startsWith("/") && !limpia.startsWith("//")) return limpia;
  if (limpia.startsWith("#")) return limpia;
  try {
    const { protocol } = new URL(limpia);
    return ["http:", "https:", "mailto:"].includes(protocol) ? limpia : "";
  } catch {
    return "";
  }
}

const esExterno = (href?: string) => Boolean(href && /^https?:\/\//.test(href));

// Los títulos del contenido arrancan en h2: el h1 es de la página.
const componentes: Components = {
  h1: ({ children }) => <h2 className="text-2xl font-bold">{children}</h2>,
  h2: ({ children }) => <h2 className="text-2xl font-bold">{children}</h2>,
  h3: ({ children }) => <h3 className="text-xl font-bold">{children}</h3>,
  h4: ({ children }) => <h4 className="text-lg font-bold">{children}</h4>,
  p: ({ children }) => <p>{children}</p>,
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="flex list-decimal flex-col gap-1 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-oro pl-4 text-muted-foreground">{children}</blockquote>
  ),
  a: ({ href, children }) =>
    href ? (
      <a
        href={href}
        className="font-semibold text-primary underline underline-offset-4"
        {...(esExterno(href) ? { rel: "noopener noreferrer", target: "_blank" } : {})}
      >
        {children}
        {esExterno(href) ? <span className="sr-only"> (abre en una pestaña nueva)</span> : null}
      </a>
    ) : (
      <span>{children}</span>
    ),
  img: () => null,
  hr: () => <hr className="border-border" />,
};

/**
 * Markdown del portal (etapa 3) sin HTML crudo (`skipHtml`), sin imágenes y con enlaces filtrados.
 * Lo usan las páginas públicas y la vista previa del editor del panel.
 */
export function ContenidoMarkdown({
  texto,
  className,
}: {
  texto: string | null;
  className?: string;
}) {
  if (!texto) return null;
  return (
    <div className={cn("flex max-w-prose flex-col gap-4 text-lg leading-relaxed", className)}>
      <Markdown skipHtml urlTransform={urlSegura} components={componentes}>
        {texto}
      </Markdown>
    </div>
  );
}
