# Sistema de diseño

La paleta sale de la credencial del Colegio. Es el punto de partida, no una marca cerrada con manual.

## Tokens

| Token                   | Valor     | Uso                                                 |
| ----------------------- | --------- | --------------------------------------------------- |
| `--marca` / `--primary` | `#0B5D3B` | Acciones principales, texto de marca sobre claro.   |
| `--marca-oscura`        | `#06402A` | Encabezado, pie y barra lateral.                    |
| `--oro`                 | `#C9A24A` | Filete, borde, texto solo sobre verde oscuro.       |
| `--background`          | `#F4F7F4` | Fondo de página.                                    |
| `--foreground`          | `#14241C` | Texto.                                              |
| `--card`                | `#FFFFFF` | Tarjetas.                                           |
| `--muted-foreground`    | `#2C4036` | Texto secundario sobre claro.                       |
| `--destructive`         | `#8C1D18` | Error. No es el único indicador: siempre hay texto. |

Contraste aproximado, texto normal:

- `#0B5D3B` sobre blanco: 7.9 a 1.
- `#06402A` sobre blanco: 11.8 a 1.
- Blanco sobre `#0B5D3B`: 7.9 a 1.
- `#C9A24A` sobre `#06402A`: 4.9 a 1. Sirve para texto.
- `#C9A24A` sobre blanco: 2.4 a 1. No sirve para texto ni para un ícono chico. Solo filetes, fondos y marcas grandes acompañadas de texto.

Los tokens de shadcn (`--primary`, `--sidebar`, `--ring`) apuntan a esta paleta en `src/app/globals.css`.

## Tipografía

[Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible), pesos 400 y 700, cargada con `next/font`. Está elegida porque los pacientes y muchos matriculados son adultos mayores.

- Cuerpo: 18px (`text-lg` en el `body`), interlineado holgado.
- Título de página: 30px o más, peso 700.
- No usar el oro en versalitas chicas sobre blanco. «Ley 5784/13» va en oro sobre el verde oscuro.

## Marca

El logo es la vectorización del archivo oficial del Colegio: huella con caduceo, gota con el mapa de Jujuy y la leyenda «Colegio de Podólogos de Jujuy · Ley 5784/13» en tipografía condensada. Su verde propio es `#0D8B3D` y no reemplaza a los tokens del sitio. La fuente única es `src/components/marca/trazados-logo.json`: la usan `LogoColegio` (SVG en línea, para manipularlo) y `node scripts/generar-logos.mjs`, que regenera `public/marca/` y `src/app/icon.svg`. Un test compara los archivos con el componente.

- Variantes: `isotipo`, `horizontal`, `vertical`, `insignia` (círculo blanco con el emblema verde, para superficies oscuras) y `sello`.
- Tonos: `color` (verde oficial sobre fondo claro), `blanco` (fondos oscuros) y `negro` (impresión en blanco y negro). Los huecos del trazado dejan ver el fondo.
- En el cromo del sitio se usan los archivos estáticos con `ImagenLogo`, que quedan en caché. `LogoColegio` se reserva para usos en línea.
- En el encabezado va la insignia con el nombre y la ley como texto vivo, para que se lea. El logo completo va en el pie y en piezas fijas.

## Componentes

- shadcn/ui sobre Radix, estilo `radix-nova`. Configuración en `components.json`.
- `Button` tamaño `default`: alto mínimo 48px y texto de 18px. `lg` es todavía más grande. `xs` y `sm` no se usan en una acción principal.
- `Badge` de la librería es chico. Si comunica un estado al usuario, se agranda con clases (`min-h-8`, `text-base`).
- Enlaces de navegación: alto mínimo 48px, en `src/components/navegacion/lista-de-enlaces.tsx`. La barra lateral de las zonas privadas vive en `src/components/navegacion/barra-lateral.tsx`.
- Una página sin lógica usa `PaginaPendiente`: un `h1`, un párrafo y la lista de lo que falta.

## Accesibilidad

Objetivo: WCAG 2.2 AA.

- `lang="es-AR"` en el documento.
- Un enlace «Saltar al contenido» al principio.
- Cada página tiene un solo `h1`.
- El foco es un anillo de 3px. Sobre el verde oscuro, el anillo es oro.
- No transmitir el estado solo con color. «Habilitado» se lee, no se adivina.
- Contraste de texto AA. El oro decorativo no cuenta como texto.
- Objetivos táctiles de al menos 48px en lo que la persona tiene que apretar.
- Una decisión por paso en la reserva. El resumen queda fijo abajo.
- El sitio sale en claro. El bloque `.dark` existe para no heredar el negro de la plantilla, y no se activa.
- Respetar `prefers-reduced-motion` cuando haya animación: `globals.css` la neutraliza para todo el sitio.
- Formularios con `label` visible, no solo un placeholder.

## Credencial

El diseño existente de la credencial se conserva como referencia visual. La pieza que implementa la etapa 1 es una credencial impresa de 85 × 55 mm con:

- frente: encabezado verde con el nombre del Colegio, la ley y la leyenda «Credencial profesional», y filete oro;
- frente: matrícula destacada en la barra verde, nombre, título y foto;
- frente: fecha de emisión;
- dorso: tres afirmaciones de la acreditación, QR, «Verificación de matrícula» y la línea de la presidencia;
- encabezado de ambas caras con la insignia del logo oficial, y franja inferior del dorso con el contacto institucional de `SITIO.contacto`;
- sin DNI, sin vencimiento y sin estado impreso ni palabra equivalente. El QR abre `/verificar/[token]` y el estado vigente se consulta ahí;
- referencia visual separada: la pantalla de verificación, que no es parte de la pieza impresa;
- versión vertical para llevar como identificación, con los mismos datos en otro orden; si se imprime desde el sistema y con qué medidas es la [pregunta 41](preguntas-abiertas.md).

También se corrige el dibujo ASCII de la referencia en `wireframes.md` y las maquetas guardadas cuando se carguen. No se agregan teléfono ni correo de una persona a la maqueta del repo.
