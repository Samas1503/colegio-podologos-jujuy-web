# Etapa 4 (anexo A) — Mapa corporal interactivo y afecciones codificadas

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa base: [etapa 4 — historia clínica](etapa-4-historia-clinica.md). Spec equivalente del backend: [anexo A del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-4-anexo-mapa-corporal-y-afecciones.md). Decisiones del backend: ADR 0010 (CIE-10) y ADR 0011 (SSE), en el mismo repositorio.

Convenciones del anexo: `H-4A.n` historia, `RN-4A.n` regla visible, `T-4A.Fn` tarea del frontend, `PA-4A.n` pregunta abierta (compartida con el backend). Ejemplos ficticios: paciente `Ana Ejemplo`, documento `00000000`.

## 1. Objetivo y alcance

Una podóloga necesita **ver sobre una ilustración del pie (o de la mano u otra zona tratada) las afecciones que tiene el paciente, separadas y clasificadas por el código sanitario estándar, actualizándose en tiempo real**. Este anexo especifica la interfaz: un mapa corporal SVG interactivo con zonas clicables, marcadores por categoría de código, leyenda, filtro por código, lista equivalente accesible y actualización en vivo.

**Referencias visuales.** La podóloga y el usuario compartieron enlaces de Pinterest como ejemplo.

- **Referencia 1: `https://pin.it/2XY5jemA8` (el ejemplo del mapa de afecciones).** Pinterest redirigió el enlace corto a su portada genérica (`ar.pinterest.com/?show_error=true`) en dos intentos, con `curl` y con el lector web, y no se pudo ver el pin. **No se pudo describir ni usar.** Queda pedir una captura (PA-4A.9).
- **Referencia 2: `https://pin.it/7I4eyx2V6`** (pin «Medical Dashboard UI | Visual Design Principles», Alaa M. Hussein, publicado en Behance). Muestra dos pantallas de un panel médico sobre fondo gris claro: tarjetas muy redondeadas de relieve suave, riel lateral de íconos con el ítem activo resaltado, buscador, campana y avatar arriba, tarjetas de métricas con minigráficos y una tarjeta destacada con relleno de acento; a la derecha, un **modelo anatómico grande (corazón o cuerpo humano) dentro de un halo circular, con puntos luminosos como zonas de interés sobre el cuerpo**, y una **tarjeta flotante pequeña** (frecuencia cardíaca, oxígeno) superpuesta en una esquina del modelo; un carrusel de «estado del cuerpo» con tarjetas por órgano. Los textos de la lámina explican jerarquía visual y una grilla de 8 px.
- **Referencia 3 (interfaz general): `https://pin.it/57fsTwYHp`** (pin «Health Dashboard», proyecto «Mour» de Afterglow). Panel claro con contenedor blanco redondeado: riel lateral con botón principal en forma de pastilla, lista de navegación con chevrones, pestañas «Info / Chat / Doctor page», tres tarjetas cuadradas redondeadas con ilustración de línea (una resaltada con relleno), calendario mensual con días marcados, lista de agenda con avatar y chevron, tarjeta promocional y una ilustración de apoyo. Mucho aire y un solo color de acento. Sus ideas generales se aplican en [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

**Qué se toma para el mapa (con la paleta del Colegio, nunca los colores de las imágenes).**

- De la referencia 2: silueta grande dentro de un **halo circular** suave (`verde-50` sobre `--fondo`), **puntos de interés** sobre las zonas con anillo exterior fino (nuestros marcadores con forma y sigla, no solo un punto luminoso), una **tarjeta flotante «En vivo»** superpuesta en la esquina del mapa (estado de conexión y contador de afecciones vigentes), un **carrusel de regiones** (Pie izquierdo, Pie derecho, Mano) en tarjetas con una miniatura, y la **grilla de 8 px** para separar elementos.
- De la referencia 3: **tarjetas de categoría** redondeadas con ícono de línea para la leyenda y el filtro (la categoría activa se rellena de verde `#0B5D3B` con texto blanco), **pestañas** para región y vista, lista de afecciones con chevron al final de cada fila, aire generoso y un único acento (verde) con el oro `#C9A24A` solo para selección y foco sobre oscuro.
- No se toma: relieve neumórfico con sombras gris sobre gris (no cumple contraste de bordes 3:1), puntos que pulsan sin pausa (se reemplazan por un anillo estático y un destello único de 200 ms que respeta `prefers-reduced-motion`), colores azul o rosa de las láminas, ilustraciones, avatares ni texto de las imágenes.

**Contrato objetivo.** Es el de la spec del backend (anexo A): `listCatalogoVersiones`, `listCatalogoCodigos`, `listCatalogoZonas`, `listAfecciones`, `createAfeccion`, `getAfeccion`, `createAfeccionEvento`, `getAfeccionesResumen` y `streamAfecciones`. Hasta que existan en `openapi/v1.yaml`, el frontend usa la API simulada de `e2e/api-simulada/`.

Criterios del anexo (trazan a CA-4.2):

- CA-4A.1 El profesional marca una afección sobre el mapa con zona, código, lado y severidad y queda guardada.
- CA-4A.2 Ve las afecciones vigentes separadas y clasificadas por código, con leyenda y filtro.
- CA-4A.3 Un cambio hecho en otro dispositivo aparece en el mapa en menos de 5 segundos, sin recargar y sin mover el foco.
- CA-4A.4 Todo se puede hacer con teclado, con lector de pantalla y con el dedo en celular y tableta.

## 2. Dentro y fuera de alcance

**Dentro.** Componentes `MapaCorporal`, `SiluetaPie`, `SiluetaMano`, `ZonaInteractiva`, `MarcadorAfeccion`, `LeyendaAfecciones` (tarjetas de categoría), `FlotanteEnVivo`, `SelectorRegion` (tarjetas con miniatura), `FiltroCodigos`, `ListaAfecciones`, `PanelAfeccion`, `SelectorCodigo`; hook `useAfeccionesEnVivo`; proxy de stream en el servidor de Next; pie izquierdo y derecho en vista dorsal y plantar; uñas por dedo; mano como región opcional; resolver, actualizar y anular; leyenda y filtro por código y por categoría; texto alternativo; modo de zoom; actualización en vivo con respaldo por sondeo.

**Fuera.** Zonas de otros segmentos (PA-4A.2); fotos de lesión; sugerencias o diagnóstico automático; mapeos a CIE-11 o SNOMED CT; impresión o PDF del mapa; informe al paciente (PA-4A.6); edición de entradas ya guardadas; WebSocket.

## 3. Roles

Solo `profesional` propietario de la historia. Los demás roles no ven la ruta ni el componente. El control real es de la API y RLS; la interfaz no precarga ni deja en la URL o el título de la pestaña ningún dato clínico.

## 4. Historias de usuario

### H-4A.1 — ver las afecciones sobre el mapa

Trazabilidad: CA-4A.2. Pantalla o pieza: `MapaCorporal` en `/profesional/mis-pacientes/[historiaId]`.

- **Dado** una historia ficticia con tres afecciones vigentes de grupos distintos en el pie derecho
- **Cuando** abre la historia y elige la región «Pie» y el lado «Derecho» con `getByRole('tab', { name: 'Pie derecho' })`.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`) y 200 en `.../afecciones/resumen` (`getAfeccionesResumen`).
- **Entonces** la silueta muestra un marcador por afección en su zona, con forma, sigla y color de su categoría, y la leyenda lista solo las categorías presentes con su cantidad.
- Test e2e: `e2e/etapa-4a/mapa.spec.ts › «muestra marcadores por categoría»`.

### H-4A.2 — marcar una afección tocando o haciendo clic en una zona

Trazabilidad: CA-4A.1. Pantalla o pieza: `ZonaInteractiva`, `PanelAfeccion`.

- **Dado** una historia propia abierta en vista plantar del pie izquierdo
- **Cuando** toca la zona «Cabeza del metatarsiano 1» con `getByRole('button', { name: /Cabeza del metatarsiano 1, pie izquierdo/ })`, elige el código `L84` en el selector y la severidad «Moderada» y confirma con `getByRole('button', { name: 'Registrar afección' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion`) con la cabecera `Idempotency-Key`.
- **Entonces** aparece el marcador de hiperqueratosis en esa zona, se anuncia «Registrada: Corns and callosities L84, cabeza del metatarsiano 1, pie izquierdo» y el foco vuelve a la zona.
- Test e2e: `e2e/etapa-4a/registrar.spec.ts › «registra una afección desde la silueta»`.

### H-4A.3 — marcar una afección solo con teclado

Trazabilidad: CA-4A.4. Pantalla o pieza: `MapaCorporal`.

- **Dado** una historia propia abierta, con el foco en el mapa
- **Cuando** usa las flechas hasta la zona accesible `getByRole('button', { name: /Uña del dedo 1/ })`, `Enter` para abrir el panel, escribe «tiña» en `getByRole('combobox', { name: 'Código' })`, elige un resultado con las flechas y `Enter`, y guarda con `getByRole('button', { name: 'Registrar afección' })`.
- **Y** la API simulada responde 200 en `GET /v1/catalogos/zonas` y `GET /v1/catalogos/codigos?q=tina` (`listCatalogoZonas`, `listCatalogoCodigos`) y 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion`).
- **Entonces** el recorrido sigue el orden anatómico (dedos 1 a 5, antepié, mediopié, retropié), un único `Tab` entra al mapa y otro sale, `Escape` cierra el panel y devuelve el foco a la zona, y no se necesita ningún gesto de arrastre.
- Test e2e: `e2e/etapa-4a/teclado.spec.ts › «registra una afección sin mouse»`.

### H-4A.4 — usar la lista equivalente (lector de pantalla)

Trazabilidad: CA-4A.4. Pantalla o pieza: `ListaAfecciones`.

- **Dado** una historia con afecciones vigentes
- **Cuando** activa «Ver como lista» con `getByRole('switch', { name: 'Ver como lista' })` o navega con lector de pantalla.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`) con afecciones ficticias agrupables.
- **Entonces** ve una lista agrupada por categoría con zona, lado, código, título, severidad y fecha, cada ítem es un botón que abre el mismo panel, y el SVG queda con `aria-hidden` en la vista de lista; el nombre accesible de cada zona del SVG incluye zona, lado, vista y afecciones vigentes («Uña del dedo 1, pie derecho, vista dorsal. 1 afección vigente: Tinea unguium B35.1, moderada»).
- Test e2e: `e2e/etapa-4a/lista.spec.ts › «la lista equivale al mapa»`.

### H-4A.5 — filtrar por código y por categoría

Trazabilidad: CA-4A.2. Pantalla o pieza: `FiltroCodigos`, `LeyendaAfecciones`.

- **Dado** una historia con afecciones de tres categorías
- **Cuando** escribe `B35` en `getByRole('combobox', { name: 'Filtrar por código' })` o activa la categoría desde la leyenda con `getByRole('button', { name: /Micóticas/ })`.
- **Y** la API simulada responde 200 en `GET /v1/catalogos/codigos?q=B35` (`listCatalogoCodigos`) y en `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`).
- **Entonces** el mapa atenúa con patrón (no solo opacidad) los marcadores que no coinciden, la lista se reduce, se anuncia «2 afecciones coinciden» y «Quitar filtros» restaura todo.
- Test e2e: `e2e/etapa-4a/filtros.spec.ts › «filtra por código y categoría»`.

### H-4A.6 — ver cambios en vivo desde otro dispositivo

Trazabilidad: CA-4A.3. Pantalla o pieza: `useAfeccionesEnVivo`.

- **Dado** el mapa abierto y un stream activo
- **Cuando** la API simulada emite el evento SSE `afeccion` `{ seq, afeccionId, tipo: "registrada" }` desde otra sesión mientras el foco está en `getByRole('button', { name: /Uña del dedo 1/ })`.
- **Y** la interfaz pide `GET .../afecciones?desde=<seq>` (`listAfecciones`).
- **Entonces** el marcador nuevo aparece en menos de 5 s con una transición de opacidad, se anuncia con `aria-live="polite"` «Se registró B35.1 en uña del dedo 1, pie derecho», el foco no se mueve y se muestra el indicador «En vivo».
- Test e2e: `e2e/etapa-4a/envivo.spec.ts › «refleja un cambio de otro dispositivo»`.

### H-4A.7 — conexión caída y reanudación

Trazabilidad: CA-4A.3. Pantalla o pieza: `useAfeccionesEnVivo`.

- **Dado** el stream abierto
- **Cuando** se corta la conexión y la API simulada responde tres veces con error al reabrir, con el foco en `getByRole('button', { name: /Uña del dedo 1/ })`.
- **Entonces** el indicador cambia a «Actualizando cada pocos segundos» (sondeo cada 5 s con `desde=`), vuelve a «En vivo» al recuperar el stream con `Last-Event-ID`, no hay marcadores duplicados ni perdidos y el mapa sigue usable.
- Test e2e: `e2e/etapa-4a/envivo.spec.ts › «cae a sondeo y recupera»`.

### H-4A.8 — resolver, actualizar y anular

Trazabilidad: CA-4A.1. Pantalla o pieza: `PanelAfeccion`.

- **Dado** una afección vigente seleccionada
- **Cuando** elige `getByRole('button', { name: 'Marcar como resuelta' })`, o `getByRole('button', { name: 'Actualizar severidad' })` con motivo, o `getByRole('button', { name: 'Anular' })` con motivo en un `AlertDialog`.
- **Y** la API simulada responde 201 en `POST .../afecciones/{afeccionId}/eventos` (`createAfeccionEvento`).
- **Entonces** el marcador desaparece de la vista «Vigentes» y aparece en «Resueltas» o «Anuladas» según el caso, «Anular» exige motivo, y la interfaz no ofrece editar ni borrar.
- Test e2e: `e2e/etapa-4a/eventos.spec.ts › «resuelve, actualiza y anula sin editar»`.

### H-4A.9 — errores de código y zona

Trazabilidad: CA-4A.1. Pantalla o pieza: `PanelAfeccion`.

- **Dado** el panel abierto
- **Cuando** confirma con `getByRole('button', { name: 'Registrar afección' })` y la API simulada responde `422 CODIGO_NO_ASIGNABLE` o `422 ZONA_NO_CATALOGADA` o una respuesta con `advertencias: [{ codigo: "ZONA_INUSUAL" }]`.
- **Entonces** el error se muestra debajo del selector con texto, no solo color, sin repetir el valor enviado; la advertencia pide confirmar con «Registrar de todos modos»; el foco va al resumen de errores.
- Test e2e: `e2e/etapa-4a/errores.spec.ts › «explica códigos no asignables y zonas inusuales»`.

### H-4A.10 — pantalla chica y tableta

Trazabilidad: CA-4A.4. Pantalla o pieza: `MapaCorporal`, modo de zoom.

- **Dado** un celular de 360 px de ancho
- **Cuando** abre el mapa, usa `getByRole('button', { name: 'Acercar' })` y `getByRole('button', { name: 'Alejar' })`, o pellizca, y toca la zona accesible `getByRole('button', { name: /Uña del dedo 1/ })`.
- **Y** la API simulada responde 200 en `GET /v1/catalogos/zonas?region=pie` (`listCatalogoZonas`) y `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`).
- **Entonces** no hay desplazamiento horizontal de la página, cada zona tiene un área tocable de al menos 24×24 px (44 px en modo táctil), la leyenda y los filtros quedan debajo del mapa, y en lg (≥ 1024 px) quedan al costado.
- Test e2e: `e2e/etapa-4a/responsive.spec.ts › «es usable a 360 px y en tableta»`.

### H-4A.11 — sin permiso o historia ajena

Trazabilidad: CA-4A.4. Pantalla o pieza: `MapaCorporal`.

- **Dado** un profesional que abre la historia de otro profesional.
- **Cuando** intenta abrir la historia con `getByRole('link', { name: 'Abrir historia' })` y la API simulada responde `404 NO_ENCONTRADO`, o `403 SIN_PERMISO` a otro rol.
- **Entonces** se muestra el estado «No tiene permiso para ver esta sección…» ya definido en etapa 4, sin abrir stream ni mostrar datos, y el título de la pestaña no contiene datos del paciente.
- Test e2e: `e2e/etapa-4a/acceso.spec.ts › «no abre stream ni muestra datos de historia ajena»`.

## 5. Reglas de negocio visibles en la UI

- RN-4A.1 Solo se ofrecen códigos del catálogo activo (CIE-10). Se muestran **código y título oficial en inglés de la OMS**; el título en español se muestra si `tituloEsVerificado` es true, y si no, con la marca «provisional».
- RN-4A.2 Un código no asignable no se puede elegir: el selector lo muestra como encabezado deshabilitado con su descendencia.
- RN-4A.3 Registros inmutables: la interfaz ofrece «resolver», «actualizar» y «anular», nunca «editar» ni «borrar».
- RN-4A.4 «Actualizar» y «Anular» exigen motivo (1 a 300 caracteres).
- RN-4A.5 El lado (izquierdo, derecho) siempre es visible en el nombre de la zona y en cada marcador.
- RN-4A.6 La severidad es del registro del profesional, no del código. La leyenda lo aclara.
- RN-4A.7 La interfaz no muestra datos clínicos en URL, título, `localStorage`, `sessionStorage` ni logs.
- RN-4A.8 Zona inusual para un código: advertencia con confirmación explícita.
- RN-4A.9 El estado en vivo es informativo y no sustituye a la confirmación de guardado: «Registrada» aparece solo tras `201`.

## 6. Pantallas y rutas

### Mapa corporal de la historia

- **Ruta y grupo:** componente dentro de `/profesional/mis-pacientes/[historiaId]`, sección «Mapa de afecciones»; sin ruta propia.
- **Propósito:** ver y registrar afecciones del paciente en una ilustración, clasificadas por código.
- **Quién:** `profesional` propietario.
- **Componentes:** `Tabs` (región: Pie, Mano), `ToggleGroup` (vista: Dorsal, Plantar / Palmar), `Tabs` (lado: Izquierdo, Derecho), `MapaCorporal` (SVG), `LeyendaAfecciones`, `FiltroCodigos` (`Command` en `Popover`), `Switch` «Ver como lista», `ListaAfecciones`, `Badge` «En vivo», `Button` de zoom, `Sheet` en celular y `Dialog` en escritorio para `PanelAfeccion`, `AlertDialog` para anular, `Alert`, `Skeleton`.
- **Datos:** `GET /v1/catalogos/versiones` (`listCatalogoVersiones`, versiones y atribución), `GET /v1/catalogos/zonas` (`listCatalogoZonas`, DTO `Zona { id, codigo, region, vista, tipo, nombreEs, orden }`, filtro `region`), `GET /v1/catalogos/codigos` (`listCatalogoCodigos`, DTO `CodigoCatalogo { id, sistema, codigo, tituloOms, tituloEs|null, tituloEsVerificado, grupo, asignable, versionCatalogo }`, filtros `grupo`, `q`, `sistema`), `GET /v1/historias-clinicas/{historiaId}/afecciones` (`listAfecciones`, filtros `estado` y `desde`, DTO `Afeccion`), `GET /v1/historias-clinicas/{historiaId}/afecciones/resumen` (`getAfeccionesResumen`, DTO `AfeccionesResumen`), `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion`, DTO `AfeccionAlta`, `Idempotency-Key` obligatoria con `428 IDEMPOTENCIA_REQUERIDA`, 201), `GET /v1/historias-clinicas/{historiaId}/afecciones/{afeccionId}` (`getAfeccion`, 404 uniforme), `POST /v1/historias-clinicas/{historiaId}/afecciones/{afeccionId}/eventos` (`createAfeccionEvento`, DTO `AfeccionEventoAlta`, 201; `409 AFECCION_NO_VIGENTE`) y `GET /v1/historias-clinicas/{historiaId}/afecciones/stream` (`streamAfecciones`, `text/event-stream`, `429 LIMITE_STREAMS`). Errores de validación: `400 SOLICITUD_INVALIDA`, `422 CODIGO_NO_CATALOGADO`, `422 CODIGO_NO_ASIGNABLE` y `422 ZONA_NO_CATALOGADA`; acceso con `401 NO_AUTENTICADO`, `403 SIN_PERMISO` o `404 NO_ENCONTRADO`. Las llamadas salen del servidor de Next (ver sección 8).
- **Estados:**
  - Cargando: skeleton con la silueta del pie y la leyenda; no un spinner solo.
  - Vacío: «Todavía no hay afecciones registradas. Toque una zona del pie para registrar la primera.» con la lista de zonas como alternativa.
  - Error: «No pudimos cargar el mapa. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: marcador con forma, sigla y color; «Registrada» tras confirmación.
  - En vivo: indicador «En vivo»; en respaldo, «Actualizando cada pocos segundos».
- **Acciones y feedback:** tocar zona, elegir código, severidad y nota opcional, confirmar. Cada acción exitosa se anuncia por `aria-live`. No hay confirmaciones optimistas de guardado.
- **Responsive:** mobile (360 px): mapa a ancho completo, botones de zoom, panel como `Sheet` inferior, leyenda y filtros debajo; md (768 px): mapa con lista al costado; lg: mapa, leyenda, filtros y lista visibles a la vez.
- **Caché:** sin caché del navegador ni del servidor; `Cache-Control: no-store` y estado solo en memoria.

### Panel de afección

- **Ruta y grupo:** `Sheet` o `Dialog` abierto desde una zona o un ítem de la lista; sin ruta propia.
- **Propósito:** registrar una afección nueva o actuar sobre una existente.
- **Componentes:** zona (solo lectura), lado (solo lectura), `SelectorCodigo` (`Command`: busca por código y por título), `RadioGroup` de severidad, `Textarea` de nota (máx. 1.000), historial de eventos de la afección, botones «Registrar afección», «Marcar como resuelta», «Actualizar», «Anular».
- **Estados:** cargando historial con skeleton; error de código o zona debajo del campo; advertencia de zona inusual; anular con motivo obligatorio.
- **Caché:** ninguna; se descarta al cerrar.

## 7. Flujos y formularios

El formulario central es el panel de afección; su comportamiento depende del mapa SVG, que se especifica aquí junto con los gestos y atajos.

**Composición visual (referencias 2 y 3).** Escritorio: columna central con el mapa dentro de un halo circular (`verde-50` sobre `--fondo`, borde decorativo) y, a la derecha, tarjetas de categoría. La **tarjeta flotante «En vivo»** (`FlotanteEnVivo`) se superpone en la esquina inferior del halo con el estado de conexión y el total de afecciones vigentes; en 360 px pasa a una franja sobre el mapa para no tapar zonas ni foco. Las regiones se eligen con tarjetas con miniatura (Pie izquierdo, Pie derecho, Mano) en un carrusel horizontal con botones «Anterior» y «Siguiente» y sin depender del desplazamiento táctil. La leyenda es una grilla de **tarjetas de categoría** con ícono de línea (`lucide-react`), sigla, nombre y cantidad; la tarjeta activa se rellena de `#0B5D3B` con texto blanco (7.95:1) y las inactivas llevan borde `--input`. Espaciado en múltiplos de 8 px. Sin sombras gris sobre gris: elevación solo con `--sombra-1` o `--sombra-2` verdes y borde.

**Siluetas.** Dibujo propio en SVG (no imágenes de terceros ni de Pinterest): pie izquierdo y derecho, vistas dorsal y plantar, y mano izquierda y derecha, vistas dorsal y palmar. Los dos lados son un espejo del mismo dibujo (`transform="scale(-1,1)"`) para mantener un solo conjunto de zonas. `viewBox` fijo y `preserveAspectRatio="xMidYMid meet"`; sin tamaños en píxeles.

**Zonas.** Cada zona del catálogo del backend (`catalogo_zonas.codigo`) es un `<g data-zona="PIE-UNA-1">` con una forma (`path`) de relleno `--mapa-zona` y borde `--mapa-borde` (3.55:1 sobre fondo). El orden DOM sigue el orden anatómico del campo `orden` del catálogo. Zonas pequeñas (uñas, espacios interdigitales) llevan un `<rect>` invisible ampliado para llegar a 24×24 px CSS en 360 px y 44×44 px en modo táctil (`pointer-coarse`).

**Marcadores.** Un `MarcadorAfeccion` por afección vigente, en el centro de su zona (varias en la misma zona se disponen en círculo). Cada categoría (campo `grupo` del catálogo) tiene **forma, sigla y color** propios, de modo que el color nunca es el único canal (WCAG 1.4.1):

| `grupo`               | Etiqueta en leyenda     | Sigla | Forma                    | Color (fondo) | Contraste sobre `#FFFFFF` |
| --------------------- | ----------------------- | ----- | ------------------------ | ------------- | ------------------------: |
| micotica              | Micóticas               | MI    | círculo                  | `#6B3FA0`     |                      7.38 |
| viral                 | Virales (verrugas)      | VI    | triángulo                | `#A64B00`     |                      5.79 |
| infeccion_local       | Infecciones locales     | IL    | cuadrado                 | `#8C1D18`     |                      9.11 |
| ungueal               | Uñas                    | UN    | rombo                    | `#0B5D3B`     |                      7.95 |
| hiperqueratosis       | Callos y durezas        | HQ    | hexágono                 | `#7A5C00`     |                      6.25 |
| deformidad            | Deformidades            | DF    | pentágono                | `#1B5A8C`     |                      7.27 |
| dolor_osteoarticular  | Dolor y osteoarticular  | DO    | cuadrado redondeado      | `#8A3B12`     |                      7.73 |
| neuropatica_diabetica | Neuropática y diabética | ND    | estrella                 | `#A3195B`     |                      7.38 |
| ulcera                | Úlceras                 | UL    | círculo con borde doble  | `#5C0F0F`     |                     13.72 |
| vascular              | Vasculares              | VA    | triángulo invertido      | `#0B6E7A`     |                      5.96 |
| dermatologica         | Dermatológicas          | DE    | rombo con borde doble    | `#4D5F00`     |                      7.11 |
| traumatica            | Traumáticas             | TR    | hexágono con borde doble | `#3D3D8F`     |                      9.28 |
| lesion_pigmentada     | Lesiones pigmentadas    | LP    | cruz                     | `#1F1F1F`     |                     16.48 |
| otra                  | Otras                   | OT    | círculo vacío            | `#4A5A52`     |                      7.30 |

Los marcadores llevan contorno interior blanco de 2 px y exterior `#06402A` de 1 px, y la sigla va en blanco (contraste de la tabla). Los contrastes se calcularon sobre `#FFFFFF`; al implementar, T-4A.F2 repite el cálculo sobre `#F4F7F4` y sobre el relleno de zona y los registra en la tabla de etapa 0. La severidad se expresa con el grosor del contorno y con texto («Leve», «Moderada», «Severa»), nunca solo con color.

**Selección y foco.** Zona seleccionada: relleno oro `#C9A24A` con texto o borde `#06402A` (4.93:1) y trazo de 3 px. Foco de teclado: anillo `#06402A` de 3 px con separación blanca de 2 px sobre fondos claros (nunca oro sobre blanco, 2.40:1). El foco no queda tapado por el `Sheet` ni por cabeceras fijas (WCAG 2.4.11).

**Teclado.** Un solo tope de tabulación para el mapa (`roving tabindex`). Flechas: siguiente o anterior zona anatómica; `Inicio` y `Fin`: primera y última; `Enter` o `Espacio`: abrir el panel; `Escape`: cerrar y devolver el foco; `F` abre el filtro; `L` alterna la lista. Hay botones visibles para todo lo que hace un atajo.

**Alternativa al gesto.** El zoom por pellizco es opcional: siempre hay botones «Acercar», «Alejar» y «Restablecer». No hay arrastre para ninguna acción (WCAG 2.5.7). Los objetivos cumplen 2.5.8; el mapa no bloquea el zoom del navegador.

**Texto alternativo.** El SVG lleva `role="group"` y `aria-label="Mapa del pie derecho, vista plantar. 3 afecciones vigentes"`, con `<title>` y `<desc>`. Cada zona tiene `role="button"` y un nombre accesible completo (zona, lado, vista, afecciones vigentes con código). La lista equivalente (H-4A.4) ofrece la misma información y la mismas acciones.

**Movimiento.** Aparición de marcadores solo con `opacity` en `--dur-media`; con `prefers-reduced-motion: reduce`, sin transición.

## 8. Experiencia de uso

La experiencia incluye actualización en vivo y degradación controlada cuando el canal no está disponible.

**Decisión.** SSE con respaldo por sondeo, igual que el backend (ADR 0011).

- **Proxy en el servidor.** El token de sesión nunca llega al navegador (regla de etapa 0). El stream pasa por un route handler de Next (`GET /api/historias/[historiaId]/afecciones/stream`, runtime Node, `dynamic = 'force-dynamic'`) que valida sesión y rol, abre `streamAfecciones` en la API con el token del servidor y reenvía los eventos. El navegador usa `EventSource` nativo con la cookie de sesión del mismo origen; por eso `Authorization` no es un problema.
- **Reanudación.** El navegador reenvía `Last-Event-ID` automáticamente; el proxy lo pasa a la API.
- **Datos.** El evento solo trae `{seq, afeccionId, tipo}`. El hook pide el delta por un route handler `GET /api/historias/[historiaId]/afecciones?desde=<seq>` y lo mezcla en un almacén en memoria por `afeccionId`, ordenado por `seq`.
- **Respaldo.** Tras tres fallos seguidos, sondeo cada 5 s, solo con la pestaña visible y al recuperar foco. Vuelve a SSE cuando una reapertura funciona.
- **Ciclo de vida.** El stream se abre solo con la pestaña visible, se cierra al salir de la historia y se reabre antes de la vida máxima de 15 minutos del backend. Un stream por pestaña.
- **Accesibilidad del vivo.** Un único `aria-live="polite"` con cola y mensajes cortos; si llegan más de 3 cambios en 5 s se anuncia «3 cambios nuevos» y se ofrece verlos. El foco no se mueve nunca por un cambio remoto.
- **Límite de plataforma.** Si el alojamiento corta funciones largas, el cliente ya reabre con `Last-Event-ID`; se verifica en T-4A.F6 (riesgo en sección 13).
- **Sin datos clínicos en el canal** y sin `localStorage`.

## 9. Seguridad y privacidad

- Las afecciones son **datos de salud sensibles** (Ley 25.326 arts. 2, 7 y 8; Ley 26.529).
- Llamadas desde el servidor; ningún token ni dato clínico en `localStorage`, `sessionStorage`, URL, título ni logs del navegador.
- Respuestas y route handlers con `Cache-Control: no-store`; sin prefetch de la sección; `robots` excluye `/profesional`.
- Los textos de afecciones y notas se renderizan como texto; nunca `dangerouslySetInnerHTML`.
- Las fixtures y la API simulada usan solo ejemplos ficticios del [README](README.md) y el catálogo público. Nunca datos de pacientes, ni `matriculados.csv`, ni capturas con datos reales.
- La atribución de la OMS (nombre, edición, fuente, «contenido sin modificar») se muestra en un pie de la leyenda y en la página de ayuda. No se incluye contenido de SNOMED CT ni de CIE-11.
- La silueta es obra propia; no se copian ilustraciones de terceros.

## 10. Requisitos no funcionales

Accesibilidad objetivo: WCAG 2.2 AA (1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.1.1, 2.1.2, 2.4.7, 2.4.11, 2.5.1, 2.5.7, 2.5.8, 3.3.1, 3.3.2, 4.1.2, 4.1.3).

| Atributo    | Requisito                                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| Rendimiento | INP menor que 200 ms al tocar una zona; el componente del mapa se carga con `dynamic` y no pesa en rutas públicas |
| Reflow      | Sin desplazamiento horizontal desde 320 px (1.4.10)                                                               |
| Texto       | Legible con 200 % de zoom de texto; Atkinson Hyperlegible                                                         |
| Táctil      | Objetivos de 24 px mínimo y 44 px en `pointer: coarse`                                                            |
| Paleta      | Marca `#0B5D3B` y `#C9A24A`; el oro nunca como texto sobre blanco                                                 |
| Tiempo real | Cambio remoto visible en menos de 5 s                                                                             |

## 11. Estrategia de tests

- Vitest + Testing Library: orden de zonas, nombre accesible por zona, roving tabindex, mezcla de deltas por `seq`, deduplicación, filtro por código y por categoría, lógica de respaldo por sondeo.
- Playwright en `celular` (Pixel 5), `tablet` (768×1024) y `escritorio`: H-4A.1 a H-4A.11, con la API simulada que emite SSE controlado.
- `@axe-core/playwright` en la pantalla con mapa, con panel abierto y en la vista de lista: sin violaciones serias ni críticas.
- Prueba de contraste de los 14 marcadores sobre blanco, `#F4F7F4` y relleno de zona.
- Prueba de que no se escribe nada en `localStorage` y de que la URL y el título no tienen datos clínicos.
- Captura visual por viewport de pie dorsal, plantar y mano, con y sin filtros.

## 12. Dependencias

- Backend anexo A (catálogos, afecciones, stream) y etapa 4 (historias).
- Etapa 0 del frontend: tokens, shadcn/ui ajustado, sesión del lado del servidor, API simulada, axe.
- Decisiones del cliente: PA-4A.1 a PA-4A.9.
- Sin dependencias nuevas obligatorias: SVG propio, `lucide-react` y shadcn existentes. `cmdk` entra con el componente `Command` de shadcn.

## 13. Riesgos y mitigaciones

| Riesgo                                                | Mitigación                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Zonas diminutas difíciles de tocar                    | Áreas ampliadas, modo zoom y lista equivalente                                  |
| Demasiadas categorías para distinguir                 | Forma, sigla y color; filtro y leyenda; validar el agrupamiento con la podóloga |
| Streams largos cortados por el alojamiento            | Reapertura con `Last-Event-ID`, respaldo por sondeo y verificación en T-4A.F6   |
| Datos clínicos expuestos por el canal vivo o la caché | Evento mínimo, `no-store`, estado en memoria                                    |
| El ejemplo de referencia no se pudo ver               | Pedir captura (PA-4A.9) y ajustar la ilustración                                |
| Silueta que no representa bien la anatomía            | Revisión con la podóloga antes de implementar                                   |
| Códigos CIE-10 que no coinciden con su práctica       | PA-4A.1 y PA-4A.3; catálogo versionado                                          |

## 14. Preguntas abiertas

- PA-4A.1 a PA-4A.8: las mismas del [anexo del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-4-anexo-mapa-corporal-y-afecciones.md) (codificación que usa hoy, manos y otras zonas, lista de códigos, escala de severidad, advertir o bloquear, informe al paciente, uso en tablet durante la consulta, auditoría de lecturas).
- **PA-4A.9** Una captura o descripción del ejemplo de referencia `pin.it/2XY5jemA8` (no se pudo abrir) y qué le gusta de él.
- **PA-4A.10** Si prefiere ilustración realista o esquemática, y si necesita vista lateral del pie.
- Siguen abiertas las preguntas generales del proyecto (correo del Colegio, Ley 5784/13 o /18, teléfono de una autoridad).

## 15. Desglose de tareas

| Tarea    | Descripción                                                                                                    | Criterio de cierre                                      |
| -------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| T-4A.F1  | Dibujar siluetas SVG de pie (dorsal y plantar) con las zonas del catálogo y `data-zona`                        | Revisión visual; un `rect` ampliado por zona pequeña    |
| T-4A.F2  | Tokens `--mapa-*` y `--afeccion-*` (color, forma, sigla), contraste calculado y registrado                     | Prueba de contraste verde                               |
| T-4A.F3  | `MapaCorporal`, `ZonaInteractiva`, roving tabindex y nombre accesible por zona                                 | H-4A.3 pasa; axe verde                                  |
| T-4A.F4  | `MarcadorAfeccion`, `LeyendaAfecciones` y `FiltroCodigos`                                                      | H-4A.1 y H-4A.5 pasan                                   |
| T-4A.F5  | `PanelAfeccion`, `SelectorCodigo` y errores de código y zona                                                   | H-4A.2, H-4A.8 y H-4A.9 pasan                           |
| T-4A.F6  | `useAfeccionesEnVivo`, proxy SSE, sondeo de respaldo y anuncios `aria-live`                                    | H-4A.6 y H-4A.7 pasan; prueba contra el alojamiento     |
| T-4A.F7  | `ListaAfecciones` y alternativa accesible                                                                      | H-4A.4 pasa                                             |
| T-4A.F8  | Responsive, modo de zoom y objetivos táctiles                                                                  | H-4A.10 pasa en los tres viewports                      |
| T-4A.F9  | Acceso y permisos: sin stream ni datos de historia ajena                                                       | H-4A.11 pasa                                            |
| T-4A.F10 | Silueta de mano y zonas de mano                                                                                | Bloqueada por PA-4A.2                                   |
| T-4A.F11 | Ajustes según el ejemplo de referencia                                                                         | Bloqueada por PA-4A.9                                   |
| T-4A.F12 | Composición visual: halo, `FlotanteEnVivo`, `SelectorRegion` y tarjetas de categoría con la paleta del Colegio | Revisión visual en tres viewports; contraste verificado |
