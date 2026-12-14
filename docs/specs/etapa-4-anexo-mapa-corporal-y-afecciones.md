# Etapa 4 (anexo A) — Mapa corporal interactivo y afecciones codificadas

Estado: spec, sin implementar. Fecha: 2026-12-08. Actualizado el 2026-12-08: el mapa pasa de siluetas SVG 2D a un **modelo 3D interactivo**, según el prototipo aprobado por el usuario ([prototipo 3D en Netlify](https://colegio-podologos-prototipo-mapa.netlify.app)). Actualizado el 2026-12-14: el render del simulador consume la capa consolidada de marcas CIE-10 con diagnósticos codificados, según la reunión del 2026-12-13 con el Colegio (ver la sección 16, que manda sobre lo anterior donde difiere).

Complemento: [anexo C — código interno de afecciones](etapa-4-anexo-c-codigo-interno-afecciones.md), simbología propia del Colegio que no reemplaza el CIE-10 y solo ven los profesionales.

Etapa base: [etapa 4 — historia clínica](etapa-4-historia-clinica.md). Spec equivalente del backend: [anexo A del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-4-anexo-mapa-corporal-y-afecciones.md). Decisiones del backend: ADR 0010 (CIE-10) y ADR 0011 (SSE), en el mismo repositorio.

Convenciones del anexo: `H-4A.n` historia, `RN-4A.n` regla visible, `T-4A.Fn` tarea del frontend, `PA-4A.n` pregunta abierta (compartida con el backend). Ejemplos ficticios: paciente `Ana Ejemplo`, documento `00000000`.

## 1. Objetivo y alcance

Una podóloga necesita **ver sobre una ilustración del pie (o de la mano u otra zona tratada) las afecciones que tiene el paciente, separadas y clasificadas por el código sanitario estándar, actualizándose en tiempo real**. Este anexo especifica la interfaz: un **mapa corporal 3D** interactivo (three.js) con zonas seleccionables sobre la malla, marcadores por categoría de código anclados a la superficie, vistas de cámara predefinidas, leyenda, filtro por código, lista equivalente accesible (también como respaldo sin WebGL) y actualización en vivo.

**Referencias visuales.** La podóloga y el usuario compartieron enlaces de Pinterest como ejemplo.

- **Referencia 1: `https://pin.it/2XY5jemA8` (el ejemplo del mapa de afecciones).** Pinterest redirigió el enlace corto a su portada genérica (`ar.pinterest.com/?show_error=true`) en dos intentos, con `curl` y con el lector web, y no se pudo ver el pin. **No se pudo describir ni usar.** Queda pedir una captura (PA-4A.9).
- **Referencia 2: `https://pin.it/7I4eyx2V6`** (pin «Medical Dashboard UI | Visual Design Principles», Alaa M. Hussein, publicado en Behance). Muestra dos pantallas de un panel médico sobre fondo gris claro: tarjetas muy redondeadas de relieve suave, riel lateral de íconos con el ítem activo resaltado, buscador, campana y avatar arriba, tarjetas de métricas con minigráficos y una tarjeta destacada con relleno de acento; a la derecha, un **modelo anatómico grande (corazón o cuerpo humano) dentro de un halo circular, con puntos luminosos como zonas de interés sobre el cuerpo**, y una **tarjeta flotante pequeña** (frecuencia cardíaca, oxígeno) superpuesta en una esquina del modelo; un carrusel de «estado del cuerpo» con tarjetas por órgano. Los textos de la lámina explican jerarquía visual y una grilla de 8 px.
- **Referencia 3 (interfaz general): `https://pin.it/57fsTwYHp`** (pin «Health Dashboard», proyecto «Mour» de Afterglow). Panel claro con contenedor blanco redondeado: riel lateral con botón principal en forma de pastilla, lista de navegación con chevrones, pestañas «Info / Chat / Doctor page», tres tarjetas cuadradas redondeadas con ilustración de línea (una resaltada con relleno), calendario mensual con días marcados, lista de agenda con avatar y chevron, tarjeta promocional y una ilustración de apoyo. Mucho aire y un solo color de acento. Sus ideas generales se aplican en [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

**Qué se toma para el mapa (con la paleta del Colegio, nunca los colores de las imágenes).**

- De la referencia 2: silueta grande dentro de un **halo circular** suave (`verde-50` sobre `--fondo`), **puntos de interés** sobre las zonas con anillo exterior fino (nuestros marcadores con forma y sigla, no solo un punto luminoso), una **tarjeta flotante «En vivo»** superpuesta en la esquina del mapa (estado de conexión y contador de afecciones vigentes), un **carrusel de regiones** (Pie izquierdo, Pie derecho, Mano) en tarjetas con una miniatura, y la **grilla de 8 px** para separar elementos.
- De la referencia 3: **tarjetas de categoría** redondeadas con ícono de línea para la leyenda y el filtro (la categoría activa se rellena de verde `#0B5D3B` con texto blanco), **pestañas** para región y vista, lista de afecciones con chevron al final de cada fila, aire generoso y un único acento (verde) con el oro `#C9A24A` solo para selección y foco sobre oscuro.

**Referencia aprobada: prototipo 3D.** El 2026-12-08 el usuario aprobó el prototipo interactivo del mapa de afecciones publicado en <https://colegio-podologos-prototipo-mapa.netlify.app>. Es la **referencia visual y de interacción** de este anexo y reemplaza a las siluetas SVG 2D previstas antes. El prototipo es una maqueta estática con datos ficticios: sin backend, con el canal «en vivo» simulado y sin guardar nada. El producto reproduce su aspecto y su comportamiento con la API real. En el prototipo los nombres de las mallas de zona y el teclado difieren en algunos detalles (ver «Zonas 3D» y «Teclado» más abajo); lo que vale es lo escrito en este anexo.

- No se toma: relieve neumórfico con sombras gris sobre gris (no cumple contraste de bordes 3:1), puntos que pulsan sin pausa (se reemplazan por un anillo estático y un destello único de 200 ms que respeta `prefers-reduced-motion`), colores azul o rosa de las láminas, ilustraciones, avatares ni texto de las imágenes.

**Contrato objetivo.** Es el de la spec del backend (anexo A): `listCatalogoVersiones`, `listCatalogoCodigos`, `listCatalogoZonas`, `listAfecciones`, `createAfeccion`, `getAfeccion`, `createAfeccionEvento`, `getAfeccionesResumen` y `streamAfecciones`. Hasta que existan en `openapi/v1.yaml`, el frontend usa la API simulada de `e2e/api-simulada/`.

Criterios del anexo (trazan a CA-4.2):

- CA-4A.1 El profesional marca una afección sobre el mapa con zona, código, lado y severidad y queda guardada.
- CA-4A.2 Ve las afecciones vigentes separadas y clasificadas por código, con leyenda y filtro.
- CA-4A.3 Un cambio hecho en otro dispositivo aparece en el mapa en menos de 5 segundos, sin recargar y sin mover el foco.
- CA-4A.4 Todo se puede hacer con teclado, con lector de pantalla y con el dedo en celular y tableta.

## 2. Dentro y fuera de alcance

**Dentro.** Componentes `MapaCorporal3D` (escena three.js), `ModeloCorporal` (GLB de pie y mano), `Zona3D` (zona seleccionable por raycast), `ControlesCamara` (vistas predefinidas, órbita, zoom), `MarcadorAfeccion3D` (marcador anclado con etiqueta CSS2D), `RespaldoLista` (lista equivalente automática sin WebGL), `PanelZona`, `LineaTiempoRegistro`, `LeyendaAfecciones` (tarjetas de categoría), `FlotanteEnVivo`, `SelectorRegion` (tarjetas con miniatura), `FiltroCodigos`, `ListaAfecciones`, `PanelAfeccion`, `SelectorCodigo`; hook `useAfeccionesEnVivo`; proxy de stream en el servidor de Next; pie izquierdo y derecho en vista dorsal y plantar; uñas por dedo; mano como región opcional; resolver, actualizar y anular; leyenda y filtro por código y por categoría; texto alternativo; modo de zoom; actualización en vivo con respaldo por sondeo.

**Fuera.** Zonas de otros segmentos (PA-4A.2); fotos de lesión; sugerencias o diagnóstico automático; mapeos a CIE-11 o SNOMED CT; impresión o PDF del mapa; informe al paciente (PA-4A.6); edición de entradas ya guardadas; WebSocket.

## 3. Roles

Solo `profesional` propietario de la historia. Los demás roles no ven la ruta ni el componente. El control real es de la API y RLS; la interfaz no precarga ni deja en la URL o el título de la pestaña ningún dato clínico.

## 4. Historias de usuario

### H-4A.1 — ver las afecciones sobre el mapa

Trazabilidad: CA-4A.2. Pantalla o pieza: `MapaCorporal` en `/profesional/mis-pacientes/[historiaId]`.

- **Dado** una historia ficticia con tres afecciones vigentes de grupos distintos en el pie derecho
- **Cuando** abre la historia y elige la región «Pie» y el lado «Derecho» con `getByRole('tab', { name: 'Pie derecho' })`.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`) y 200 en `.../afecciones/resumen` (`getAfeccionesResumen`).
- **Entonces** el modelo 3D muestra un marcador por afección en su zona, con la forma y la sigla de su categoría y el indicador de severidad (tonos solo de la paleta del Colegio), y la leyenda lista solo las categorías presentes con su cantidad.
- Test e2e: `e2e/etapa-4a/mapa.spec.ts › «muestra marcadores por categoría»`.

### H-4A.2 — marcar una afección tocando o haciendo clic en una zona

Trazabilidad: CA-4A.1. Pantalla o pieza: `ZonaInteractiva`, `PanelAfeccion`.

- **Dado** una historia propia abierta en vista plantar del pie izquierdo
- **Cuando** toca la zona «Cabeza del metatarsiano 1» con `getByRole('button', { name: /Cabeza del metatarsiano 1, pie izquierdo/ })`, elige el código `L84` en el selector y la severidad «Moderada» y confirma con `getByRole('button', { name: 'Registrar afección' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion`) con la cabecera `Idempotency-Key`.
- **Entonces** aparece el marcador de hiperqueratosis en esa zona, se anuncia «Registrada: Corns and callosities L84, cabeza del metatarsiano 1, pie izquierdo» y el foco vuelve a la zona.
- Test e2e: `e2e/etapa-4a/registrar.spec.ts › «registra una afección desde el modelo 3D»`.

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
- **Entonces** ve una lista agrupada por categoría con zona, lado, código, título, severidad y fecha, cada ítem es un botón que abre el mismo panel, y el lienzo 3D queda oculto (`hidden`) y sin renderizar en la vista de lista; el nombre accesible del mapa y de la zona enfocada incluye zona, lado, vista y afecciones vigentes («Uña del dedo 1, pie derecho, vista dorsal. 1 afección vigente: Tinea unguium B35.1, moderada»).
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
- **Cuando** abre el mapa, gira el modelo con un dedo, usa `getByRole('button', { name: 'Acercar' })` y `getByRole('button', { name: 'Alejar' })`, o pellizca, y toca la zona «Uña del dedo 1» (o la elige con `getByRole('combobox', { name: 'Ir a zona' })`).
- **Y** la API simulada responde 200 en `GET /v1/catalogos/zonas?region=pie` (`listCatalogoZonas`) y `GET /v1/historias-clinicas/{historiaId}/afecciones?estado=vigente` (`listAfecciones`).
- **Entonces** no hay desplazamiento horizontal de la página, el área tocable es la zona sobre la malla y, si es pequeña, la ayuda el selector «Ir a zona» y la vista «Uñas»; la leyenda y los filtros quedan debajo del mapa, y en lg (≥ 1280 px) quedan al costado.
- Test e2e: `e2e/etapa-4a/responsive.spec.ts › «es usable a 360 px y en tableta»`.

### H-4A.11 — sin permiso o historia ajena

Trazabilidad: CA-4A.4. Pantalla o pieza: `MapaCorporal`.

- **Dado** un profesional que abre la historia de otro profesional.
- **Cuando** intenta abrir la historia con `getByRole('link', { name: 'Abrir historia' })` y la API simulada responde `404 NO_ENCONTRADO`, o `403 SIN_PERMISO` a otro rol.
- **Entonces** se muestra el estado «No tiene permiso para ver esta sección…» ya definido en etapa 4, sin abrir stream ni mostrar datos, y el título de la pestaña no contiene datos del paciente.
- Test e2e: `e2e/etapa-4a/acceso.spec.ts › «no abre stream ni muestra datos de historia ajena»`.

## 5. Reglas de negocio visibles en la UI

- RN-4A.1 Solo se ofrecen códigos del catálogo activo (CIE-10). Se muestran **código y título oficial en inglés de la OMS**; el título en español se muestra solo si `tituloEsVerificado` es true. Los títulos en español del producto **tienen que salir de la fuente oficial de la DEIS** (edición en español de la CIE-10), no de las traducciones provisionales del prototipo. Mientras no estén verificados, la interfaz usa el título de la OMS como respaldo (RN-4A.14 del backend).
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
- **Componentes:** `SelectorRegion` (tarjetas con miniatura: Pie derecho, Pie izquierdo, Mano derecha, Mano izquierda, con la cantidad de vigentes), selector «Ir a zona» (`Select` nativo, lista ordenada del catálogo), `Switch` «Ver como lista», `MapaCorporal3D` (three.js), barra de vistas de cámara (3/4, Dorsal, Plantar / Palmar, Medial / lado del pulgar, Lateral / lado del meñique, Uñas), botones de zoom «Acercar», «Alejar» y «Restablecer», `FlotanteEnVivo`, `LeyendaAfecciones`, `FiltroCodigos` (`Command` en `Popover`), `Switch` «Ver como lista», `ListaAfecciones`, `Badge` «En vivo», `Button` de zoom, `Sheet` en celular y `Dialog` en escritorio para `PanelAfeccion`, `AlertDialog` para anular, `Alert`, `Skeleton`.
- **Datos:** `GET /v1/catalogos/versiones` (`listCatalogoVersiones`, versiones y atribución), `GET /v1/catalogos/zonas` (`listCatalogoZonas`, DTO `Zona { id, codigo, region, vista, tipo, nombreEs, orden }`, filtro `region`), `GET /v1/catalogos/codigos` (`listCatalogoCodigos`, DTO `CodigoCatalogo { id, sistema, codigo, tituloOms, tituloEs|null, tituloEsVerificado, grupo, asignable, versionCatalogo }`, filtros `grupo`, `q`, `sistema`), `GET /v1/historias-clinicas/{historiaId}/afecciones` (`listAfecciones`, filtros `estado` y `desde`, DTO `Afeccion`), `GET /v1/historias-clinicas/{historiaId}/afecciones/resumen` (`getAfeccionesResumen`, DTO `AfeccionesResumen`), `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion`, DTO `AfeccionAlta`, `Idempotency-Key` obligatoria con `428 IDEMPOTENCIA_REQUERIDA`, 201), `GET /v1/historias-clinicas/{historiaId}/afecciones/{afeccionId}` (`getAfeccion`, 404 uniforme), `POST /v1/historias-clinicas/{historiaId}/afecciones/{afeccionId}/eventos` (`createAfeccionEvento`, DTO `AfeccionEventoAlta`, 201; `409 AFECCION_NO_VIGENTE`) y `GET /v1/historias-clinicas/{historiaId}/afecciones/stream` (`streamAfecciones`, `text/event-stream`, `429 LIMITE_STREAMS`). Errores de validación: `400 SOLICITUD_INVALIDA`, `422 CODIGO_NO_CATALOGADO`, `422 CODIGO_NO_ASIGNABLE` y `422 ZONA_NO_CATALOGADA`; acceso con `401 NO_AUTENTICADO`, `403 SIN_PERMISO` o `404 NO_ENCONTRADO`. Las llamadas salen del servidor de Next (ver sección 8).
- **Estados:**
  - Cargando: la interfaz de alrededor (regiones, leyenda, filtros) se muestra enseguida y el escenario 3D muestra «Cargando modelo 3D…» sobre el halo hasta que llegan el chunk 3D y el GLB.
  - Sin WebGL o fallo al crear el contexto: se activa sola la vista de lista con un aviso «Este navegador no tiene WebGL, así que se muestra la lista equivalente al mapa 3D». Si falla la descarga del modelo, el mismo respaldo con «No se pudo cargar el modelo 3D».
  - Vacío: «Todavía no hay afecciones registradas. Toque una zona del pie para registrar la primera.» con la lista de zonas como alternativa.
  - Error: «No pudimos cargar el mapa. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: marcador con forma, sigla y tono de la paleta; «Registrada» tras confirmación.
  - En vivo: indicador «En vivo»; en respaldo, «Actualizando cada pocos segundos».
- **Acciones y feedback:** tocar zona, elegir código, severidad y nota opcional, confirmar. Cada acción exitosa se anuncia por `aria-live`. No hay confirmaciones optimistas de guardado.
- **Responsive:** mobile (360 px): mapa a ancho completo, botones de zoom, panel como `Sheet` inferior, leyenda y filtros debajo; md (768 px): mapa con lista al costado; lg: mapa, leyenda, filtros y lista visibles a la vez.
- **Caché:** sin caché del navegador ni del servidor; `Cache-Control: no-store` y estado solo en memoria.

### Panel de afección

- **Ruta y grupo:** `Sheet` o `Dialog` abierto desde una zona o un ítem de la lista; sin ruta propia.
- **Propósito:** ver las afecciones de una zona y registrar una nueva o actuar sobre una existente.
- **Comportamiento del prototipo aprobado:** el panel se abre al hacer clic o tocar una zona, con un marcador o con «Ir a zona». Muestra la región y la vista arriba («Pie derecho · vista dorsal»), el nombre de la zona como título, la lista «Afecciones vigentes en la zona» (forma de la categoría, código, título, categoría, severidad, fecha, profesional, nota y título OMS) con «Marcar como resuelta», y el botón «Agregar afección», que despliega el formulario «Nueva afección». En escritorio es una tarjeta de vidrio flotante a la derecha del escenario; en móvil, una hoja inferior (máximo 84 % del alto). Se cierra con la X o `Escape` y devuelve el foco a donde se abrió.
- **Componentes:** zona (solo lectura), `RadioGroup` de lateralidad (derecha o izquierda, precargada con el lado de la región visible), `SelectorCodigo` (combobox que busca por código, título en español y título OMS; cada opción lleva la forma de su categoría; al elegir queda como tarjeta con «Cambiar»), `RadioGroup` de severidad (leve, moderada, severa, sin especificar), `Textarea` de nota (máx. 1.000), historial de eventos de la afección, botones «Guardar afección» («Registrar afección» en el prototipo), «Marcar como resuelta», «Actualizar», «Anular». El prototipo usa una nota de hasta 280 caracteres; el producto mantiene el máximo de 1.000 del backend (RN-4A.7 del backend).
- **Estados:** cargando historial con skeleton; error de código o zona debajo del campo; advertencia de zona inusual; anular con motivo obligatorio.
- **Caché:** ninguna; se descarta al cerrar.

## 7. Flujos y formularios

El formulario central es el panel de zona; su comportamiento depende del mapa 3D, que se especifica aquí junto con los gestos y atajos.

**Composición visual (referencias 2 y 3).** Escritorio: columna central con el mapa dentro de un halo circular (`verde-50` sobre `--fondo`, borde decorativo) y, a la derecha, tarjetas de categoría. La **tarjeta flotante «En vivo»** (`FlotanteEnVivo`) se superpone en la esquina inferior del halo con el estado de conexión y el total de afecciones vigentes; en 360 px pasa a una franja sobre el mapa para no tapar zonas ni foco. Las regiones se eligen con tarjetas con miniatura (Pie izquierdo, Pie derecho, Mano) en un carrusel horizontal con botones «Anterior» y «Siguiente» y sin depender del desplazamiento táctil. La leyenda es una grilla de **tarjetas de categoría** con la forma y la sigla de la categoría (SVG pequeño del sistema de marcadores, sección 7.6), el nombre y la cantidad de vigentes; la tarjeta activa se rellena de `#0B5D3B` con texto blanco (7.95:1) y las inactivas llevan borde `--input`. Espaciado en múltiplos de 8 px. Sin sombras gris sobre gris: elevación solo con `--sombra-1` o `--sombra-2` verdes y borde.

### 7.1 Motor 3D: three.js (decisión)

**Decisión.** El mapa se implementa con **three.js directamente** dentro de un componente cliente de Next.js (`'use client'`), no con react-three-fiber.

- El aprobado es el prototipo hecho con three.js sin React; llevar el mismo código a producción evita rehacer la escena, los controles y los marcadores.
- La escena es **imperativa** (una malla, raycast por cuadro, marcadores CSS2D, cámara con transiciones). React-three-fiber agrega su propio reconciliador para declarar objetos que acá no cambian por render de React.
- El estado de la interfaz (zona seleccionada, filtros, panel, lista) vive en React; la escena recibe comandos (`mostrarRegion`, `enfocarZona`, `aplicarVista`, `actualizarMarcadores`) y avisa eventos (`onZonaClick`, `onZonaHover`) por una interfaz chica. Así la escena se prueba aparte y se descarga aparte.
- Si más adelante la pantalla suma varias escenas o efectos declarativos, se puede pasar a react-three-fiber sin cambiar el contrato con React.

Módulos de three.js usados (todos del paquete `three`, licencia MIT): `OrbitControls`, `CSS2DRenderer`/`CSS2DObject`, `GLTFLoader` con `MeshoptDecoder` y `RoomEnvironment` (PMREM) para la luz de estudio.

### 7.2 Modelos 3D

- **Origen.** Modelos **procedurales propios**, generados por código con funciones de distancia (SDF), mallado por surface nets y suavizado de Taubin. No se usan modelos de terceros, así que no hay licencias externas que atribuir. El pie y la mano derechos se modelan una vez; el lado izquierdo es un espejo (`scale.x = -1` en el grupo externo). Las uñas son mallas aparte (esferas achatadas) sobre cada dedo, con material brillante tipo esmalte.
- **Aspecto.** Material mate tipo arcilla con tinte claro verdoso (`MeshPhysicalMaterial`, `roughness` ≈ 0,6, `sheen` suave), luz de estudio suave (hemisférica, luz principal con sombra, contraluz y luz desde abajo para la vista plantar), sombra de contacto suave sobre un plano y el halo circular verde claro con anillo dorado detrás del modelo.
- **Formato y compresión.** GLB con `EXT_meshopt_compression` y cuantización de normales. Valores del prototipo aprobado:

| Archivo    | Contenido                           | Triángulos | Tamaño GLB (meshopt) | Con gzip |
| ---------- | ----------------------------------- | ---------- | -------------------- | -------- |
| `pie.glb`  | Pie derecho (piel + 5 uñas)         | ≈ 26.900   | ≈ 163 KB             | ≈ 145 KB |
| `mano.glb` | Mano derecha (piel + 5 uñas)        | ≈ 27.000   | ≈ 174 KB             | ≈ 155 KB |
| `rig.json` | Ejes de dedos y cabezas para anclas | —          | ≈ 1 KB               | —        |

- **Presupuesto de modelos.** Máximo **250 KB** por modelo con compresión de transporte, **60.000 triángulos** por modelo y **40 KB** para `rig.json` y metadatos de zonas. Se sirve con `Cache-Control` largo e inmutable (nombre con hash). Solo se descarga el modelo de la región visible; el otro se precarga en reposo (`requestIdleCallback`).
- **Calidad.** Antes de publicar un modelo se revisa con la podóloga (PA-4A.11). Si el modelo procedural no convence, se puede reemplazar por otro modelo con licencia CC0, sin cambiar el contrato de zonas.

### 7.3 Zonas 3D

- Cada zona del catálogo del backend (`catalogo_zonas.codigo`) corresponde a una **zona nombrada** del modelo. El producto guarda las zonas como **mallas nombradas** dentro del GLB: las uñas como `PIE-UNA-1` … `PIE-UNA-5` y `MANO-UNA-1` … `MANO-UNA-5`; el resto de la piel como mallas por zona (`PIE-DEDO-1`, `PIE-ESPACIO-1`, `PIE-CABEZA-MT-1`, `PIE-ARCO`, `PIE-TALON`, `PIE-RETROPIE-DORSAL`, etc.) o, si separar la malla da bordes duros, una sola malla de piel con un atributo por vértice `zona` (índice) y una tabla `zonas[]` en `extras` del GLB que lista los códigos en el mismo orden.
- **Diferencia con el prototipo.** En el prototipo las uñas son mallas nombradas (`userData.zona`), pero el resto de la piel es una sola malla y la zona de cada vértice se calcula al cargar con reglas geométricas (distancia a los ejes de los dedos, normal y posición). Para el producto se **precalcula** esa clasificación al generar el modelo y se guarda en el GLB, para que el navegador no la calcule y para poder corregir límites a mano.
- **Catálogo.** Una zona del GLB que no exista en `GET /v1/catalogos/zonas` se ignora y se registra como advertencia sin datos clínicos; una zona del catálogo sin malla se ofrece solo en «Ir a zona» y en la lista.
- **Tobillo.** No hay código propio de tobillo: el tobillo forma parte de `PIE-RETROPIE-DORSAL`, que en la interfaz se llama **«Retropié y tobillo»**. Si la podóloga necesita separar el tobillo, se propone un código nuevo como pregunta abierta (PA-4A.12).
- **Estados de zona (colores de vértice, solo paleta).**

| Estado                        | Color de zona | Nota                                                 |
| ----------------------------- | ------------- | ---------------------------------------------------- |
| Base                          | `#E3EBE5`     | Piel clara verdosa                                   |
| Con afecciones vigentes       | `#BFD9C8`     | Tinte verde                                          |
| Con el puntero encima (hover) | `#E9D7A0`     | Tinte oro claro                                      |
| Enfocada por teclado          | `#E5CF8E`     | Tinte oro; además, etiqueta con el nombre de la zona |
| Seleccionada (panel abierto)  | `#D4B055`     | Oro                                                  |

Las uñas usan los mismos estados con su propio material. El estado nunca se comunica solo por color: el foco lleva la etiqueta con el nombre y el panel muestra el título de la zona.

### 7.4 Selección por raycast y cámara

- **Raycast.** En `pointermove` (solo mouse) y en `pointerup` se lanza un rayo desde la cámara con `THREE.Raycaster`. Si toca una uña, la zona es el nombre de esa malla; si toca la piel, se toma la zona de los vértices de la cara (mayoría). Un movimiento de más de 6 px entre `pointerdown` y `pointerup` se considera giro y no abre el panel.
- **Hover.** Resalta la zona, cambia el cursor a `pointer` y muestra un tooltip con el nombre de la zona y «N afecciones vigentes» o «Sin afecciones · clic para agregar». En táctil no hay hover.
- **Clic o toque.** Abre el panel de esa zona.
- **Cámara.** `OrbitControls` con amortiguación, sin desplazamiento lateral, distancia acotada. Vistas predefinidas en una barra de vidrio arriba del escenario:

| Vista     | Pie                      | Mano                     | Atajo |
| --------- | ------------------------ | ------------------------ | ----- |
| `tres`    | 3/4 dorsolateral         | 3/4 dorsal               | `1`   |
| `dorsal`  | Dorsal (desde arriba)    | Dorsal                   | `2`   |
| `plantar` | Plantar (desde abajo)    | Palmar                   | `3`   |
| `medial`  | Medial (borde interno)   | Lado del pulgar          | `4`   |
| `lateral` | Lateral (borde externo)  | Lado del meñique         | `5`   |
| `unas`    | Primer plano de las uñas | Primer plano de las uñas | `6`   |

Las transiciones interpolan el objetivo y la dirección en coordenadas esféricas con suavizado (≈ 700 ms); con `prefers-reduced-motion` el cambio es inmediato. «Restablecer» vuelve a 3/4. Pellizco y rueda hacen zoom; siempre hay botones «Acercar», «Alejar» y «Restablecer» (WCAG 2.5.7). Girar el modelo no es necesario para ninguna tarea: todo se puede hacer con las vistas y con «Ir a zona».

### 7.5 Marcadores anclados y oclusión

- Un `MarcadorAfeccion3D` por afección vigente: un `CSS2DObject` con un botón HTML (forma de la categoría dibujada en SVG con su sigla) ubicado en el **ancla** de la zona, un punto sobre la superficie desplazado un poco hacia afuera por la normal. Cada zona tiene un ancla precalculada (`rig.json` o `extras`).
- Varias afecciones en la misma zona se separan en horizontal (≈ 34 px entre centros).
- **Oclusión.** En cada cuadro se compara la normal del ancla con la dirección hacia la cámara; si el ancla mira hacia atrás (producto escalar menor que −0,05), el marcador se oculta (`oculto`) y no recibe clics. Así los marcadores siguen al modelo al girarlo sin atravesarlo.
- Marcador nuevo (alta propia o remota): entra desde arriba con escala (≈ 900 ms) y una **onda dorada** se expande sobre la superficie en el ancla. Con movimiento reducido, sin animación.
- Clic en un marcador: abre el panel de su zona con esa afección resaltada.
- Los marcadores son botones con nombre accesible («Callos y callosidades L84, Moderada. Cabeza del metatarsiano 2, pie derecho»).

### 7.6 Sistema de marcadores con la paleta del Colegio

Cada categoría (campo `grupo` del catálogo) se distingue por **forma y sigla**; el color usa solo verde `#0B5D3B`, verde oscuro `#06402A`, oro `#C9A24A`, blanco y neutros. Esta tabla **reemplaza** la tabla anterior de marcadores multicolores.

| `grupo`               | Etiqueta en leyenda     | Sigla | Forma                          | Tono (fondo / sigla)         |
| --------------------- | ----------------------- | ----- | ------------------------------ | ---------------------------- |
| micotica              | Micóticas               | MI    | círculo                        | verde `#0B5D3B` / blanco     |
| viral                 | Virales (verrugas)      | VI    | triángulo                      | oro `#C9A24A` / verde oscuro |
| infeccion_local       | Infecciones locales     | IL    | cuadrado                       | verde oscuro `#06402A` / oro |
| ungueal               | Uñas                    | UN    | rombo                          | verde `#0B5D3B` / blanco     |
| hiperqueratosis       | Callos y durezas        | HQ    | hexágono                       | oro `#C9A24A` / verde oscuro |
| deformidad            | Deformidades            | DF    | pentágono                      | verde oscuro `#06402A` / oro |
| dolor_osteoarticular  | Dolor y osteoarticular  | DO    | cuadrado redondeado            | blanco / verde `#0B5D3B`     |
| neuropatica_diabetica | Neuropática y diabética | ND    | estrella                       | verde `#0B5D3B` / blanco     |
| ulcera                | Úlceras                 | UL    | círculo con borde doble        | verde oscuro `#06402A` / oro |
| vascular              | Vasculares              | VA    | triángulo invertido            | blanco / verde `#0B5D3B`     |
| dermatologica         | Dermatológicas          | DE    | rombo con borde doble          | oro `#C9A24A` / verde oscuro |
| traumatica            | Traumáticas             | TR    | hexágono con borde doble       | blanco / verde `#0B5D3B`     |
| lesion_pigmentada     | Lesiones pigmentadas    | LP    | cruz                           | verde oscuro `#06402A` / oro |
| otra                  | Otras                   | OT    | círculo vacío (trazo punteado) | blanco / verde `#0B5D3B`     |

- Todos los marcadores llevan contorno exterior `#06402A` y un anillo blanco interior de 2 px, para separarse del modelo y del fondo.
- **Severidad:** grosor del contorno exterior (leve fino, moderada medio, severa grueso) y **puntos debajo del marcador**: 1 leve, 2 moderada, 3 severa, ninguno «sin especificar». Siempre se escribe también en texto («Leve», «Moderada», «Severa») en el panel, la lista y la línea de tiempo.
- **Filtro:** los marcadores que no coinciden se atenúan y se cubren con un patrón de rayas, no solo con opacidad.
- **Contraste.** Sigla sobre fondo: blanco sobre `#0B5D3B` 7,9:1; oro sobre `#06402A` 4,9:1; verde oscuro sobre `#C9A24A` 4,9:1; verde `#0B5D3B` sobre blanco 7,9:1. El oro nunca es texto sobre blanco (2,4:1). T-4A.F2 registra el cálculo final sobre el modelo.

### 7.7 Panel de zona, registro en tiempo real y tarjeta «En vivo»

- **Panel de zona.** Ver sección 6 («Panel de afección»). Formulario «Nueva afección»: búsqueda CIE-10 por código o nombre (combobox con flechas y `Enter`), lateralidad, severidad y nota breve. Al guardar: «Guardando…» y, tras `201`, «Registrada: L84 en Mediopié, cara dorsal.», con el marcador animado en el mapa. Sin código elegido: «Elegí un código del catálogo CIE-10.». Zona inusual: advertencia «Zona inusual… Podés guardarlo igual.».
- **Registro en tiempo real** (`LineaTiempoRegistro`). Columna derecha, debajo de «Filtrar». Lista ordenada de más reciente a más antigua con los eventos de afecciones (registrada, resuelta, actualizada, anulada): forma de la categoría, código, título, zona, lado, severidad, profesional y hora. Los eventos remotos recientes llevan la etiqueta «Nuevo». Cada fila es un botón que cambia a la región y al lado correctos, enfoca la zona con la cámara y abre el panel.
- **Tarjeta «En vivo»** (`FlotanteEnVivo`). Tarjeta de vidrio superpuesta en la esquina inferior derecha del escenario (en móvil, franja debajo del modelo). Muestra el punto de estado con pulso lento, «En vivo» (o «Actualizando cada pocos segundos» en respaldo, o «En pausa»), el total de afecciones vigentes y el último cambio remoto («Lic. Profesional B registró B07 en cabeza del metatarsiano 3, pie derecho · Ver»). «Ver» lleva a la zona. Botón «Pausar» / «Reanudar» para detener la actualización visual durante la consulta. Un destello dorado único avisa de un cambio nuevo.
- **Diferencia con el prototipo.** En el prototipo el canal en vivo es un temporizador que agrega registros de ejemplo cada 10 s. En el producto es SSE con respaldo por sondeo (sección 8).

### 7.8 Accesibilidad del mapa 3D

- **Vista de lista equivalente.** Interruptor «Ver como lista» (`role="switch"`). Muestra las afecciones vigentes agrupadas por categoría, con zona, lado, código, título, severidad y fecha; cada ítem abre el mismo panel. El escenario 3D se oculta y deja de renderizar.
- **Respaldo automático sin WebGL.** Si no se puede crear un contexto WebGL (o se pierde: `webglcontextlost`), o si falla la descarga del modelo, se activa la vista de lista con un aviso y el interruptor queda deshabilitado. La lista tiene la misma información y las mismas acciones.
- **Teclado.** El lienzo es enfocable (`tabindex="0"`, `role="application"`, `aria-roledescription="mapa corporal 3D"`). Flechas: zona siguiente o anterior en el orden anatómico del catálogo; la cámara vuela a la zona enfocada y aparece una etiqueta con su nombre; `Inicio` y `Fin`: primera y última; `Enter` o `Espacio`: abrir el panel; `Escape`: cerrar el panel y devolver el foco; `+` y `−`: zoom; `R`: restablecer; `1` a `6`: vistas; `F`: foco en el filtro; `L`: alternar la lista. El selector «Ir a zona» da acceso directo a cualquier zona sin recorrer el modelo. Los atajos de una letra se desactivan cuando el foco está en un campo de texto.
- **Texto alternativo.** El lienzo tiene `aria-label` con región y cantidad: «Mapa 3D: Pie derecho. 8 afecciones vigentes. Usá las flechas para recorrer las zonas y Enter para abrirlas.». El nombre de cada zona enfocada se anuncia con zona, lado, vista y afecciones vigentes con código y severidad («Uña del dedo 2, pie derecho, vista dorsal. 1 afección vigente: …»).
- **`aria-live`.** Una sola región `aria-live="polite"` para anuncios de foco de zona, altas, resoluciones y cambios remotos; se agrupan si llegan más de 3 cambios en 5 s. El foco nunca se mueve por un cambio remoto.
- **Movimiento reducido.** Con `prefers-reduced-motion: reduce` no hay transiciones de cámara, ni animación de entrada de marcadores, ni ondas, ni pulso del indicador «En vivo».
- **Foco visible.** Anillo de 3 px `#06402A` con separación blanca; en la barra lateral oscura, oro.

### 7.9 Rendimiento

- **Carga diferida.** three.js, los cargadores y la escena van en un chunk aparte que se carga con `next/dynamic` (`ssr: false`) solo cuando se abre la pestaña «Mapa de afecciones». Las rutas públicas y el resto del panel no lo descargan.
- **Presupuesto móvil** (gama media, red 4G): chunk 3D ≤ **200 KB gzip** (three.js ≈ 420 KB sin comprimir: `three.module.js` + `three.core.js` ≈ 290 KB + 129 KB gzip del prototipo, que importa más de lo necesario; se reduce con tree-shaking del bundler); modelo ≤ **250 KB**; **≤ 650 KB** en total para la primera vista del mapa.
- **DPR.** `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`; en móvil se puede bajar a 1,5 si el cuadro tarda más de 20 ms.
- **Render.** Un solo `requestAnimationFrame` (`setAnimationLoop`), que se detiene con la pestaña oculta, con la vista de lista activa o cuando la escena está quieta y no hay animaciones. Sombras con mapa de 1024², `PCFShadowMap`.
- **Recursos.** Al salir de la historia se liberan geometrías, materiales, texturas y el renderizador (`dispose`) y se quitan los objetos CSS2D.
- Meta: 60 fps en notebook de gama media y 30 fps o más en tableta; INP menor que 200 ms al tocar una zona.

### 7.10 Diseño adaptable

| Ancho                   | Distribución                                                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Escritorio (≥ 1280 px)  | Barra lateral completa; escenario 3D a la izquierda y columna derecha (categorías, filtro, registro en tiempo real); panel de zona flotante a la derecha.                                                                |
| Tableta (821 a 1279 px) | Barra lateral de íconos; escenario y columna derecha lado a lado; la barra de vistas baja al borde inferior del escenario; objetivos táctiles de 44 px o más.                                                            |
| Móvil (≤ 820 px)        | Barra inferior de navegación; regiones en carrusel horizontal; escenario a 66 % del alto de pantalla; «En vivo» como franja debajo del modelo; categorías, filtro y registro apilados; panel de zona como hoja inferior. |

Sin desplazamiento horizontal desde 320 px. El lienzo usa `touch-action: none` solo dentro del escenario, para girar y pellizcar sin mover la página.

**Selección y foco.** Zona seleccionada: tinte oro sobre la malla (ver tabla de estados de zona, sección 7.3). Foco de teclado: tinte oro claro sobre la malla y etiqueta con el nombre; el lienzo enfocado muestra un anillo interior. El foco no queda tapado por el panel ni por cabeceras fijas (WCAG 2.4.11).

**Alternativa al gesto.** Girar y pellizcar son opcionales: vistas predefinidas, botones de zoom y «Ir a zona» hacen lo mismo. No hay arrastre para ninguna acción (WCAG 2.5.7). El mapa no bloquea el zoom del navegador fuera del escenario.

**Movimiento.** Aparición de marcadores con desplazamiento y escala cortos y onda dorada; transiciones de cámara suaves. Con `prefers-reduced-motion: reduce`, sin transición.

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
- El modelo 3D es obra propia, generado por código; no se copian modelos ni ilustraciones de terceros.
- Los archivos del modelo y de three.js son estáticos y públicos: no contienen datos de pacientes.

## 10. Requisitos no funcionales

Accesibilidad objetivo: WCAG 2.2 AA (1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.1.1, 2.1.2, 2.4.7, 2.4.11, 2.5.1, 2.5.7, 2.5.8, 3.3.1, 3.3.2, 4.1.2, 4.1.3).

| Atributo    | Requisito                                                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rendimiento | INP menor que 200 ms al tocar una zona; el chunk 3D (three.js y escena) se carga con `next/dynamic` solo en la pestaña del mapa y no pesa en rutas públicas; presupuestos en la sección 7.9 |
| 3D          | Sin WebGL, la lista equivalente se activa sola; pérdida de contexto WebGL recuperada o reemplazada por la lista                                                                             |
| Reflow      | Sin desplazamiento horizontal desde 320 px (1.4.10)                                                                                                                                         |
| Texto       | Legible con 200 % de zoom de texto; Atkinson Hyperlegible                                                                                                                                   |
| Táctil      | Objetivos de 24 px mínimo y 44 px en `pointer: coarse`                                                                                                                                      |
| Paleta      | Solo verde `#0B5D3B`, verde oscuro `#06402A`, oro `#C9A24A`, blanco y neutros; el oro nunca como texto sobre blanco                                                                         |
| Tiempo real | Cambio remoto visible en menos de 5 s                                                                                                                                                       |

## 11. Estrategia de tests

- Vitest + Testing Library: orden de zonas, nombre accesible por zona, recorrido por teclado, mezcla de deltas por `seq`, deduplicación, filtro por código y por categoría, lógica de respaldo por sondeo, tabla zona del modelo ↔ código del catálogo y cálculo de oclusión de marcadores.
- **Playwright con WebGL.** Chromium con renderizado por software: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` (o `--use-gl=swiftshader` según la versión). En 1440×900, 1024×768 (táctil) y 390×844 se verifica: sin errores de consola; el modelo carga y muestra los marcadores iniciales; clic o toque real sobre una zona (se calcula el punto proyectado del ancla de la zona y se hace clic ahí) abre el panel; alta desde el formulario con búsqueda CIE-10; marcador nuevo animado; llegada de un cambio en vivo; filtro; vistas de cámara; navegación por teclado con flechas y `Enter`; vista de lista. Un proyecto aparte lanza Chromium con `--disable-webgl --disable-3d-apis` y verifica el respaldo automático a la lista. La suite del prototipo (`tools/test.cjs` en la carpeta del prototipo) sirve de base.
- Playwright en `celular` (Pixel 5), `tablet` (768×1024) y `escritorio`: H-4A.1 a H-4A.11, con la API simulada que emite SSE controlado.
- `@axe-core/playwright` en la pantalla con mapa, con panel abierto y en la vista de lista: sin violaciones serias ni críticas.
- Prueba de contraste de los 14 marcadores (sigla sobre fondo, contorno sobre blanco y sobre la piel del modelo) y de los estados de zona.
- Prueba de que no se escribe nada en `localStorage` y de que la URL y el título no tienen datos clínicos.
- Capturas visuales por viewport: vista 3/4, vista girada con marcadores, vistas plantar y medial, primer plano de uñas, panel de zona abierto, mano y móvil.

## 12. Dependencias

- Backend anexo A (catálogos, afecciones, stream) y etapa 4 (historias).
- Etapa 0 del frontend: tokens, shadcn/ui ajustado, sesión del lado del servidor, API simulada, axe.
- Decisiones del cliente: PA-4A.1 a PA-4A.9.
- Dependencia nueva: `three` (licencia MIT), cargada solo en el chunk del mapa. Se fija la versión exacta y se revisa su licencia.
- Modelos GLB propios y su generador (herramienta de desarrollo, no se publica).
- `lucide-react` y shadcn existentes para la interfaz alrededor del mapa.

## 13. Riesgos y mitigaciones

| Riesgo                                                          | Mitigación                                                                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Zonas diminutas difíciles de tocar o de ver (detrás del modelo) | Vistas predefinidas y primer plano de uñas, «Ir a zona», zoom y lista equivalente                                                     |
| Demasiadas categorías para distinguir con pocos colores         | Forma y sigla distintas por categoría, tonos de la paleta, severidad por contorno y puntos; filtro y leyenda; validar con la podóloga |
| Streams largos cortados por el alojamiento                      | Reapertura con `Last-Event-ID`, respaldo por sondeo y verificación en T-4A.F6                                                         |
| Datos clínicos expuestos por el canal vivo o la caché           | Evento mínimo, `no-store`, estado en memoria                                                                                          |
| El ejemplo de referencia no se pudo ver                         | Pedir captura (PA-4A.9) y ajustar la ilustración                                                                                      |
| El modelo 3D no representa bien la anatomía                     | Revisión con la podóloga del prototipo aprobado (PA-4A.11)                                                                            |
| Equipos sin WebGL o con GPU bloqueada                           | Respaldo automático a la lista equivalente                                                                                            |
| Peso de three.js en móviles                                     | Carga diferida del chunk, tree-shaking, presupuestos de la sección 7.9                                                                |
| Límites de zona imprecisos en la malla                          | Zonas precalculadas y guardadas en el GLB, corregibles a mano                                                                         |
| Códigos CIE-10 que no coinciden con su práctica                 | PA-4A.1 y PA-4A.3; catálogo versionado                                                                                                |

## 14. Preguntas abiertas

- PA-4A.1 a PA-4A.8: las mismas del [anexo del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-4-anexo-mapa-corporal-y-afecciones.md) (codificación que usa hoy, manos y otras zonas, lista de códigos, escala de severidad, advertir o bloquear, informe al paciente, uso en tablet durante la consulta, auditoría de lecturas).
- **PA-4A.9** Una captura o descripción del ejemplo de referencia `pin.it/2XY5jemA8` (no se pudo abrir) y qué le gusta de él.
- **PA-4A.10** Si prefiere ilustración realista o esquemática, y si necesita vista lateral del pie. _Parcialmente resuelta el 2026-12-08:_ el usuario aprobó el prototipo 3D con acabado tipo arcilla y vistas medial y lateral.
- **PA-4A.11** Validación de la anatomía del modelo 3D (pie y mano) por la podóloga.
- **PA-4A.12** Si hace falta una zona propia para el tobillo. Hoy el tobillo forma parte de `PIE-RETROPIE-DORSAL` («Retropié y tobillo»); se propone evaluar un código `PIE-TOBILLO` en el catálogo del backend.
- **PA-4A.13** Títulos en español de la CIE-10: obtenerlos de la fuente oficial de la DEIS antes de mostrarlos como oficiales. Las traducciones del prototipo son provisionales.
- Siguen abiertas las preguntas generales del proyecto (correo del Colegio, Ley 5784/13 o /18, teléfono de una autoridad).

## 15. Desglose de tareas

| Tarea    | Descripción                                                                                                                                    | Criterio de cierre                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| T-4A.F1  | Generar los GLB de pie y mano con zonas nombradas o atributo de zona y anclas, comprimidos con meshopt; integrar three.js en un chunk diferido | Presupuesto de tamaño cumplido; todas las zonas del catálogo presentes en el modelo |
| T-4A.F2  | Sistema de marcadores con la paleta del Colegio (forma, sigla, tono, severidad por contorno y puntos), estados de zona y contraste registrado  | Prueba de contraste verde                                                           |
| T-4A.F3  | `MapaCorporal3D`: escena, raycast, hover, selección, vistas de cámara, teclado con cámara que enfoca la zona y nombre accesible                | H-4A.3 pasa; axe verde                                                              |
| T-4A.F13 | Marcadores anclados con oclusión, animación de entrada y onda dorada                                                                           | Marcador nuevo visible y ocluido al girar                                           |
| T-4A.F14 | Respaldo automático sin WebGL y manejo de pérdida de contexto                                                                                  | Proyecto Playwright sin WebGL verde                                                 |
| T-4A.F15 | `LineaTiempoRegistro` y tarjeta `FlotanteEnVivo` con «Ver» y «Pausar»                                                                          | H-4A.6 y H-4A.7 pasan                                                               |
| T-4A.F4  | `MarcadorAfeccion`, `LeyendaAfecciones` y `FiltroCodigos`                                                                                      | H-4A.1 y H-4A.5 pasan                                                               |
| T-4A.F5  | `PanelAfeccion`, `SelectorCodigo` y errores de código y zona                                                                                   | H-4A.2, H-4A.8 y H-4A.9 pasan                                                       |
| T-4A.F6  | `useAfeccionesEnVivo`, proxy SSE, sondeo de respaldo y anuncios `aria-live`                                                                    | H-4A.6 y H-4A.7 pasan; prueba contra el alojamiento                                 |
| T-4A.F7  | `ListaAfecciones` y alternativa accesible                                                                                                      | H-4A.4 pasa                                                                         |
| T-4A.F8  | Responsive, modo de zoom y objetivos táctiles                                                                                                  | H-4A.10 pasa en los tres viewports                                                  |
| T-4A.F9  | Acceso y permisos: sin stream ni datos de historia ajena                                                                                       | H-4A.11 pasa                                                                        |
| T-4A.F10 | Modelo 3D de mano y zonas de mano (ya en el prototipo)                                                                                         | Bloqueada por PA-4A.2                                                               |
| T-4A.F11 | Ajustes del modelo 3D según la revisión de la podóloga                                                                                         | PA-4A.11 respondida                                                                 |
| T-4A.F12 | Composición visual: halo, `FlotanteEnVivo`, `SelectorRegion` y tarjetas de categoría con la paleta del Colegio                                 | Revisión visual en tres viewports; contraste verificado                             |

## 16. Actualización 2026-12-14 — simulador 3D con marcas codificadas consolidadas

Fuente: requerimiento 10 de la [reunión del 2026-12-13 con el Colegio](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/referencias/reunion-2026-12-13.md) y las «Actualización 2026-12-14» de la [spec del backend, etapa 4](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-4-historia-clinica.md) y del [anexo A del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-4-anexo-mapa-corporal-y-afecciones.md). Es especificación, no implementación. **Donde una sección anterior difiere, manda esta actualización.** Lo que no cambia sigue igual: el motor three.js, las zonas del catálogo, los marcadores con forma y sigla, el canal en vivo, el teclado y el respaldo por lista.

La reunión pidió un **simulador 3D del pie que marque posibles afecciones con su código** (el ejemplo dado fue `L60.0`, uña encarnada). Respecto de la ficha gráfica de zonas y del mapa de afecciones ya especificados, esto cambia qué se pinta y de dónde sale:

1. **Capa consolidada de marcas CIE-10.** Hasta aquí el mapa pintaba solo las afecciones registradas por este anexo (`listAfecciones`). Desde esta actualización el render consume además `GET /v1/historias-clinicas/{historiaId}/mapa-3d/marcas` (`listMarcasMapa3d`, DTO `MarcaMapa3d`), que devuelve en una sola lectura las **afecciones vigentes** (`origen: "afeccion"`) y los **diagnósticos CIE-10 materializados de encuentros cerrados** (`origen: "diagnostico"`), con `zonaCodigo` y `lateralidad` cuando los informó el profesional. El modelo 3D, las zonas, la lateralidad y el dedo no cambian: `PIE-UNA-n`, `PIE-DEDO-n` y `PIE-CABEZA-MT-n` identifican el dedo 1 a 5 y la lateralidad elige la malla izquierda o derecha, según RN-4A.25 del backend.
2. **Código siempre visible junto al nombre.** Toda marca —en el marcador 3D, en el panel, en la lista equivalente y en la línea de tiempo— muestra el código CIE-10 junto al título del catálogo: por ejemplo «L60.0 · Ingrowing nail». El título en español solo se muestra cuando `tituloEsVerificado` es true; si no, se usa el título oficial de la OMS como respaldo (RN-4A.1). Las descripciones clínicas redactadas quedan bloqueadas por PA-4.12 del backend: la interfaz no inventa textos de afecciones.
3. **El código interno del Colegio es una capa separada.** La capa CIE-10 es de uso general para el profesional. Las marcas del código interno del Colegio ([anexo C](etapa-4-anexo-c-codigo-interno-afecciones.md)) se superponen como **capa separada, solo para profesionales habilitados** con `afeccion_interna.leer`, y **nunca** para el paciente ni el público. No se mezclan contratos: la capa CIE-10 sale de `listMarcasMapa3d` y la interna de `GET /v1/historias-clinicas/{historiaId}/afecciones-internas`; no existe equivalencia automática entre ambos códigos y la interfaz no la infiere.
4. **Impacto en el resto del cuerpo: dependencia futura.** Visualizar cómo una afección del pie impacta en el resto del cuerpo pertenece a la etapa 8 (simulador 3D ampliado). Este anexo solo registra esa dependencia: no se detalla aquí, no se infieren cadenas musculares, articulares ni posturales, y el modelo sigue limitado a las zonas vigentes del catálogo.

### 16.1 Historias de usuario nuevas

#### H-4A.12 — ver un diagnóstico codificado sobre el modelo 3D

Trazabilidad: CA-4A.6 (2026-12-14). Pantalla o pieza: `MapaCorporal3D` en `/profesional/mis-pacientes/[historiaId]`.

- **Dado** una historia propia con un encuentro cerrado que materializó el diagnóstico ficticio `L60.0` en `PIE-UNA-1` derecho y una afección vigente `B35.1` en la misma zona
- **Cuando** el profesional abre la pestaña «Mapa de afecciones» y elige `getByRole('tab', { name: 'Pie derecho' })`.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}/mapa-3d/marcas` (`listMarcasMapa3d`) con una página que trae ambas marcas: `{ origen: 'diagnostico', codigo: 'L60.0', tituloOms: 'Ingrowing nail', zonaCodigo: 'PIE-UNA-1', lateralidad: 'derecho', severidad: null, encuentroId: '<uuid>', registradoEn: '<fecha-hora>' }` y `{ origen: 'afeccion', codigo: 'B35.1', zonaCodigo: 'PIE-UNA-1', lateralidad: 'derecho', severidad: 'moderada' }`.
- **Entonces** el modelo 3D muestra las marcas en la uña del dedo 1 del pie derecho con la forma y sigla de su categoría, el código visible junto al nombre en la etiqueta o el panel, y el nombre accesible incluye código y origen: «Ingrowing nail L60.0, diagnóstico. Uña del dedo 1, pie derecho».
- Test e2e: `e2e/etapa-4a/marcas-consolidadas.spec.ts › «dibuja el diagnóstico L60.0 sobre la uña del dedo 1»`.

#### H-4A.13 — un diagnóstico sin ubicación nunca se dibuja por inferencia

Trazabilidad: CA-4A.7 (2026-12-14). Pantalla o pieza: `MapaCorporal3D`, `ListaSinUbicacion`.

- **Dado** una historia propia con un diagnóstico `M25.5` materializado sin zona ni lateralidad
- **Cuando** el profesional abre el mapa.
- **Y** la API simulada responde 200 en `listMarcasMapa3d` con `{ origen: 'diagnostico', codigo: 'M25.5', tituloOms: 'Pain in joint', zonaCodigo: null, lateralidad: null }`.
- **Entonces** ninguna parte del modelo se marca, el diagnóstico aparece en la lista «Sin ubicación en el mapa» con código y título («M25.5 · Pain in joint»), y la lista equivalente lo incluye igual que la vista 3D, sin inventar dedo, pie ni lateralidad.
- Test e2e: `e2e/etapa-4a/marcas-consolidadas.spec.ts › «lista el diagnóstico sin ubicación sin dibujarlo»`.

#### H-4A.14 — el diagnóstico es de solo lectura en el mapa y la afección sigue accionable

Trazabilidad: CA-4A.6 (2026-12-14). Pantalla o pieza: `PanelAfeccion`, `MarcadorAfeccion3D`.

- **Dado** una historia con una marca de origen `diagnostico` y una de origen `afeccion` visibles
- **Cuando** el profesional abre el panel del diagnóstico tocando su marcador con `getByRole('button', { name: /Ingrowing nail L60.0/ })` y después el de la afección con `getByRole('button', { name: /Tinea unguium B35.1/ })`.
- **Y** la API simulada responde 200 en `listMarcasMapa3d` y `getAfeccion` según corresponda.
- **Entonces** el panel del diagnóstico se abre en solo lectura —código, título, zona, lateralidad y referencia a su encuentro, sin nota clínica— y **no** ofrece «Marcar como resuelta», «Actualizar» ni «Anular», porque el diagnóstico pertenece al encuentro cerrado e inmutable; el panel de la afección sigue ofreciendo resolver, actualizar y anular como antes.
- Test e2e: `e2e/etapa-4a/marcas-consolidadas.spec.ts › «el diagnóstico no se resuelve ni se anula desde el mapa»`.

#### H-4A.15 — la capa consolidada se actualiza tras el cierre del encuentro

Trazabilidad: CA-4A.3 y CA-4A.6 (2026-12-14). Pantalla o pieza: `useAfeccionesEnVivo` y el refresco de marcas.

- **Dado** el mapa abierto sobre una historia propia con el stream activo
- **Cuando** el profesional cierra un encuentro que materializa el diagnóstico ficticio `L60.0` ubicado y la interfaz vuelve a pedir `GET /v1/historias-clinicas/{historiaId}/mapa-3d/marcas` (`listMarcasMapa3d`).
- **Y** la API simulada responde 200 con la marca nueva de origen `diagnostico`.
- **Entonces** el marcador aparece sin recargar la página y sin mover el foco, se anuncia con `aria-live="polite"` «Se agregó el diagnóstico L60.0 en uña del dedo 1, pie derecho», y el registro en tiempo real muestra el cambio con su origen en texto; si la lectura falla, el mapa conserva las marcas anteriores y muestra el aviso de reintento sin vaciar el modelo.
- Test e2e: `e2e/etapa-4a/marcas-consolidadas.spec.ts › «refleja el diagnóstico después del cierre sin recargar»`.

#### H-4A.16 — la capa del código interno no se mezcla ni aparece sin permiso

Trazabilidad: CA-4A.7 (2026-12-14). Pantalla o pieza: `MapaCorporal3D`, capa interna del [anexo C](etapa-4-anexo-c-codigo-interno-afecciones.md).

- **Dado** una historia propia con una marca interna activa del código 13 y una marca CIE-10
- **Cuando** el profesional habilitado abre el mapa.
- **Y** la API simulada responde 200 en `listMarcasMapa3d` solo con la marca CIE-10 (nunca un campo `codigoInterno` ni `iconoClave`) y 200 en `GET /v1/historias-clinicas/{historiaId}/afecciones-internas` con la marca interna, solo si el profesional tiene `afeccion_interna.leer`.
- **Entonces** las capas se dibujan separadas y distinguibles, el conmutador de la capa interna no existe para quien no tiene el permiso, ninguna equivalencia entre códigos se muestra ni se infiere, y el paciente o el público nunca acceden a ninguna de estas pantallas.
- Test e2e: `e2e/etapa-4a/capas.spec.ts › «la capa interna es separada y solo con permiso»`.

### 16.2 Reglas de negocio visibles nuevas

- **RN-4A.10.** El render del modelo consume la capa consolidada `listMarcasMapa3d` recorriendo todas las páginas hasta agotar `siguienteCursor`; las afecciones detalladas siguen saliendo de `listAfecciones` para el panel y las acciones, porque la capa consolidada es solo para pintar y no trae notas ni historial.
- **RN-4A.11.** El código CIE-10 va siempre visible junto al título en marcador, etiqueta, panel, lista equivalente y línea de tiempo. Nunca se muestra el título sin el código ni el código sin título.
- **RN-4A.12.** Las marcas de origen `diagnostico` son de solo lectura en el mapa: no ofrecen resolver, actualizar ni anular, no muestran nota clínica (la capa no la trae) y referencian su encuentro. Las correcciones de un diagnóstico ocurren en la historia clínica según sus propias reglas, nunca desde el mapa.
- **RN-4A.13.** Sin inferencia anatómica: una marca con `zonaCodigo: null` no se dibuja y se lista en «Sin ubicación en el mapa» con código y título. La interfaz nunca supone dedo, zona ni lateralidad a partir del código.
- **RN-4A.14.** Si una afección y un diagnóstico coinciden exactamente en código, zona y lateralidad, la interfaz puede agruparlos en un solo punto visual para no superponer marcadores, pero el panel y la lista conservan los dos orígenes por separado: el backend no deduplica clínicamente y la interfaz tampoco.
- **RN-4A.15.** La capa del código interno es separada, solo se pide si el profesional tiene `afeccion_interna.leer` y nunca se mezcla con la capa CIE-10 ni aparece para el paciente o el público. Sin equivalencias automáticas ni visuales entre códigos.
- **RN-4A.16.** La capa consolidada se vuelve a pedir tras un delta relevante del stream de afecciones y tras el cierre de un encuentro; no existe un stream nuevo para diagnósticos y la aparición de diagnósticos no promete el plazo de menos de 5 segundos de CA-4A.3, que sigue limitado a afecciones.
- **RN-4A.17.** El origen de cada marca se comunica en texto —«Afección registrada» o «Diagnóstico del encuentro»— en el panel, la lista y el nombre accesible; nunca solo por forma, color o animación.

### 16.3 Pantalla del mapa: cambios de esta actualización

La ficha «Mapa corporal de la historia» de la sección 6 queda así en lo que cambia:

- **Datos:** se suma `GET /v1/historias-clinicas/{historiaId}/mapa-3d/marcas` (`listMarcasMapa3d`, DTO `MarcaMapa3d { origen, origenId, sistema, codigo, grupo, tituloOms, tituloEs|null, tituloEsVerificado, versionCatalogo, zonaCodigo|null, lateralidad|null, severidad|null, encuentroId|null, entradaId|null, registradoEn }`, orden `registradoEn` descendente y paginación `limite`/`cursor`; filtros `origen=afeccion|diagnostico` repetible y `encuentroId` opcional, con `422 REFERENCIA_INVALIDA` si el encuentro no pertenece a la historia; errores uniformes 401/403/404). Propuesto en la spec del backend, anexo A; hoy v1.yaml no existe.
- **Componentes nuevos:** `ListaSinUbicacion` (marcas con `zonaCodigo: null`), filtro «Origen» (`Todas`, `Afecciones`, `Diagnósticos`) junto a `FiltroCodigos`, y variante de solo lectura de `PanelAfeccion` para diagnósticos. Los marcadores existentes no cambian de forma ni de sistema de siglas: el origen se agrega en texto, no como color nuevo.
- **Estados:**
  - Vacío actualizado: «Todavía no hay afecciones ni diagnósticos ubicados. Toque una zona del pie para registrar la primera afección.»; si solo hay marcas sin ubicación, la lista «Sin ubicación en el mapa» se muestra igualmente.
  - Error de la capa consolidada: «No pudimos cargar las marcas del mapa. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`; las marcas ya cargadas se conservan y el modelo no se vacía.
  - El resto de los estados (cargando del modelo 3D, sin WebGL, sin permiso, en vivo) no cambia.
- **Leyenda y filtro:** la leyenda sigue agrupando por categoría de código; el filtro «Origen» atenúa con patrón las marcas del origen no elegido, igual que el filtro por código, y la lista equivalente se reduce igual.

### 16.4 Accesibilidad de la actualización

- El nombre accesible de cada marcador incluye título, código, origen, severidad cuando existe, zona y lado: «Ingrowing nail L60.0, diagnóstico. Uña del dedo 1, pie derecho» / «Tinea unguium B35.1, afección registrada, moderada. Uña del dedo 1, pie derecho».
- **La alternativa por lista nunca es opcional:** la lista equivalente muestra las mismas marcas consolidadas que el modelo 3D —afecciones, diagnósticos y la sección «Sin ubicación en el mapa»— con código, título, origen, zona, lado, severidad cuando existe y fecha; cada ítem de diagnóstico abre el mismo panel de solo lectura. Quien no usa el 3D (por teclado, lector de pantalla o falta de WebGL) accede a la misma información y a las mismas acciones disponibles.
- La interacción por touch no cambia: las marcas de diagnóstico se abren tocando su marcador o eligiendo la zona con «Ir a zona», con los mismos objetivos táctiles mínimos ya especificados.
- Los anuncios `aria-live` de marcas nuevas incluyen código y origen («Se agregó el diagnóstico L60.0 en uña del dedo 1, pie derecho») y se agrupan como el resto de los cambios en vivo; el foco nunca se mueve por una marca remota.
- La agrupación visual de RN-4A.14 nunca esconde un origen para el lector de pantalla: el punto agrupado se nombra con ambos («2 marcas: diagnóstico y afección. Uña del dedo 1, pie derecho»).

### 16.5 Endpoints del backend consumidos en esta actualización

Propuesto en la spec del backend, anexo A (2026-12-14); hoy v1.yaml no lo tiene. `Cache-Control: no-store`.

| Método | Ruta                                                      | operationId                         | Uso en el frontend                                                                                  |
| ------ | --------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| GET    | `/v1/historias-clinicas/{historiaId}/mapa-3d/marcas`      | `listMarcasMapa3d`                  | Capa CIE-10 consolidada para pintar el modelo; filtros `origen`, `encuentroId`, `limite` y `cursor` |
| GET    | `/v1/historias-clinicas/{historiaId}/afecciones-internas` | sin operationId publicado (anexo C) | Capa interna separada, solo con `afeccion_interna.leer`; nunca mezclada con la capa CIE-10          |

El resto del contrato (catálogos, afecciones, eventos, stream) no cambia. La lectura consolidada usa el permiso `historia.leer` con alcance Propio: no hay permisos nuevos, y las reglas de acceso uniformes (404 ajeno, 403 sin permiso, 401 sin sesión) se verifican igual que en H-4A.11.

### 16.6 Preguntas abiertas de esta actualización

- PA-4.12 del backend: validación con podólogos matriculados expertos de las descripciones de afecciones, la correspondencia de zonas y la forma de mostrarlas en el simulador 3D. Hasta esa reunión la interfaz no redacta descripciones clínicas. No confundir con PA-4A.12, que es solo la pregunta de la zona propia de tobillo.
- Siguen abiertas PA-4A.1 a PA-4A.13 sin cambios; en particular PA-4A.11 (validación de la anatomía del modelo) y PA-4A.13 (títulos en español de la DEIS), de las que depende cómo se muestran los nombres junto a los códigos.

### 16.7 Tareas nuevas

| Tarea    | Descripción                                                                                                                                         | Criterio de cierre                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| T-4A.F16 | Consumir `listMarcasMapa3d` con paginación completa, mezclar la capa con las afecciones y pintar las marcas de diagnóstico en el modelo 3D.         | `e2e/etapa-4a/marcas-consolidadas.spec.ts › «dibuja el diagnóstico L60.0 sobre la uña del dedo 1»` pasa.     |
| T-4A.F17 | Implementar `ListaSinUbicacion` en la vista de mapa y en la lista equivalente, sin dibujar nunca marcas con `zonaCodigo: null`.                     | `e2e/etapa-4a/marcas-consolidadas.spec.ts › «lista el diagnóstico sin ubicación sin dibujarlo»` pasa.        |
| T-4A.F18 | Implementar el panel de solo lectura para diagnósticos con referencia al encuentro y sin acciones de resolver, actualizar ni anular.                | `e2e/etapa-4a/marcas-consolidadas.spec.ts › «el diagnóstico no se resuelve ni se anula desde el mapa»` pasa. |
| T-4A.F19 | Implementar el refresco de la capa consolidada tras deltas del stream y tras el cierre de un encuentro, conservando las marcas si la lectura falla. | `e2e/etapa-4a/marcas-consolidadas.spec.ts › «refleja el diagnóstico después del cierre sin recargar»` pasa.  |
| T-4A.F20 | Implementar la separación de capas CIE-10/interna con el conmutador solo para habilitados y el filtro «Origen».                                     | `e2e/etapa-4a/capas.spec.ts › «la capa interna es separada y solo con permiso»` pasa.                        |
| T-4A.F21 | Implementar la agrupación visual de coincidencias exactas conservando ambos orígenes en el detalle y en el nombre accesible.                        | Test unitario de agrupación y axe en el panel agrupado verdes.                                               |

**Pedidos al integrador.** La capa interna, sus permisos y su selector pertenecen al [anexo C](etapa-4-anexo-c-codigo-interno-afecciones.md), que no es de esta propiedad: la integración visual de ambas capas sobre el mismo `MapaCorporal3D` (z-orden, leyenda combinada o separada) necesita coordinarse con ese frente y se reporta como nota. El cierre del encuentro que dispara el refresco de T-4A.F19 pertenece al [anexo B](etapa-4-historia-clinica-podologica.md).
