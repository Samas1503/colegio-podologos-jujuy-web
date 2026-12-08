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

## Componentes

- shadcn/ui sobre Radix, estilo `radix-nova`. Configuración en `components.json`.
- `Button` tamaño `default`: alto mínimo 48px y texto de 18px. `lg` es todavía más grande. `xs` y `sm` no se usan en una acción principal.
- `Badge` de la librería es chico. Si comunica un estado al usuario, se agranda con clases (`min-h-8`, `text-base`).
- Enlaces de navegación: alto mínimo 48px, en `src/components/navegacion/lista-de-enlaces.tsx`.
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
- Respetar `prefers-reduced-motion` cuando haya animación. Hoy no hay.
- Formularios con `label` visible, no solo un placeholder.

## Credencial

Bloques que la pantalla de credencial y la de verificación tienen que reconocer:

- Encabezado verde con el nombre del Colegio, la ley y la leyenda «Credencial profesional».
- Filete oro.
- Foto, nombre, título.
- Matrícula y estado (activo u otro) en una barra verde.
- Dorso: tres afirmaciones de la acreditación, QR, «Verificación de matrícula» y la línea de la presidencia.
- Versión vertical para llevar como identificación, con los mismos datos en otro orden.

No se agregan teléfono ni correo de una persona a la maqueta del repo.
