# Etapa 3 — Portal público

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/03-portal-publico.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-3-portal-publico.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/roadmap/etapa-3-portal-publico.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Objetivo y alcance

Dar visibilidad al Colegio y a sus capacitaciones, e informar qué profesionales están matriculados y habilitados.

Condición de alcance: [P-3](../preguntas-abiertas.md). Si el portal institucional queda en Google Sites, esta spec se reduce a `/padron` (CA-3.1 parcial y CA-3.4) y la verificación sigue en la etapa 1.

**Contrato objetivo de la etapa.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 3. Por la decisión transversal de P-42, padrón y contenidos públicos se piden desde el servidor porque tienen baja frecuencia y caché corta; verificación, disponibilidad y reserva son las rutas que salen del navegador (ver etapa 0, §7). `PadronItem` queda `{ nombreCompleto, matricula }` dentro de `Pagina`; `ContenidoPublico` incluye `id`, `tipo`, `titulo`, `cuerpo` Markdown sin HTML crudo, `inicio`, `fin` y `abiertoOtrasProvincias`. El CRUD privado de contenidos existe como propuesta del backend; por eso la edición, despublicación y detalle público ya no son huecos, aunque falte publicarlos en v1.yaml.

## 2. Dentro y fuera de alcance

**Dentro.** `/` completa; `/padron`; `/autoridades`; `/legislacion`; `/cursos`; `/eventos`; detalles `/cursos/[id]` y `/eventos/[id]`; `/panel/cursos`; `/panel/portal` para autoridades y legislación.

**Fuera.** Inscripción a cursos, porque el backend indica que no hay flujo acordado; redacción de textos legales o nombres reales de autoridades, que entrega el Colegio; redes sociales; editor libre de páginas; credencial y verificación, ya tratadas en la etapa 1.

## 3. Roles

| Rol           | Consumo público | Publicación |
| ------------- | --------------- | ----------- |
| Público       | Sí              | No          |
| `paciente`    | Sí              | No          |
| `profesional` | Sí              | No          |
| `presidencia` | Sí              | Sí          |
| `secretaria`  | Sí              | Sí          |
| `tesoreria`   | Sí              | A definir   |

El paciente no inicia sesión. Publicar incluye cursos, eventos, autoridades y legislación.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.

## 4. Historias de usuario

### H-3.1 — ver el padrón público

Trazabilidad: CA-3.1. Pantalla o pieza: /padron.

- **Dado** una persona entra sin sesión
- **Cuando** abre el padrón usando el locator accesible `getByRole('link', { name: 'Profesionales habilitados' })`.
- **Y** la API simulada responde 200 en `GET /v1/publico/{tenantSlug}/padron?limite=100` (`getPadronPublico`) con `{ datos: [{ nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000' }], siguienteCursor: null }`.
- **Entonces** se ven nombre y matrícula de personas habilitadas, sin documento, teléfono ni dirección.
- Test e2e: `e2e/etapa-3/padron.spec.ts › «muestra solo habilitados en el padrón»`.

### H-3.2 — buscar en el padrón

Trazabilidad: CA-3.1. Pantalla o pieza: /padron.

- **Dado** el padrón ficticio tiene varias personas
- **Cuando** la visitante escribe una matrícula o apellido ficticio usando el locator accesible `getByRole('searchbox', { name: 'Buscar por nombre o matrícula' })`.
- **Y** la API simulada responde 200 con `{ datos: [{ nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000' }], siguienteCursor: null }` para `q` o `matricula`.
- **Entonces** la lista se reduce, los filtros quedan en la URL y un contador `aria-live` anuncia la cantidad de resultados.
- Test e2e: `e2e/etapa-3/padron.spec.ts › «filtra el padrón por nombre o matrícula»`.

### H-3.3 — ver autoridades

Trazabilidad: CA-3.1. Pantalla o pieza: /autoridades.

- **Dado** el Colegio publicó autoridades ficticias
- **Cuando** una persona abre `/autoridades`.
- **Y** la API simulada responde 200 en `GET /v1/publico/{tenantSlug}/contenidos?tipo=autoridad` (`listContenidosPublicos`) con `{ datos: [{ id: '<uuid>', tipo: 'autoridad', titulo: '<cargo>', cuerpo: '<markdown con nombre ficticio>', inicio: null, fin: null, abiertoOtrasProvincias: false }], siguienteCursor: null }`.
- **Entonces** se ven cargo y nombre renderizados desde Markdown, sin HTML crudo. La aserción accesible principal es `getByRole('heading', { name: 'Autoridades' })`.
- Test e2e: `e2e/etapa-3/contenido-publico.spec.ts › «muestra autoridades publicadas»`.

### H-3.4 — ver legislación con su fuente

Trazabilidad: CA-3.1. Pantalla o pieza: /legislacion.

- **Dado** hay normas ficticias cargadas
- **Cuando** una persona abre legislación usando el locator accesible `getByRole('link', { name: 'Ver fuente' })`.
- **Y** la API simulada responde 200 en `listContenidosPublicos?tipo=legislacion` con `{ datos: [{ id: '<uuid>', tipo: 'legislacion', titulo: '<norma>', cuerpo: '<markdown con enlace a fuente>', inicio: null, fin: null, abiertoOtrasProvincias: false }], siguienteCursor: null }`.
- **Entonces** cada norma muestra título y cuerpo; el enlace a la fuente aparece solo si viene dentro del Markdown, porque PA-3.2 sigue abierta.
- Test e2e: `e2e/etapa-3/contenido-publico.spec.ts › «muestra legislación con fuente»`.

### H-3.5 — crear y publicar un curso

Trazabilidad: CA-3.2. Pantalla o pieza: /panel/cursos.

- **Dado** secretaría ingresó al panel
- **Cuando** completa el curso ficticio y lo publica usando el locator accesible `getByRole('button', { name: 'Publicar curso' })`.
- **Y** la API simulada responde 201 en `POST /v1/contenidos` (`createContenido`, DTO `ContenidoAlta`) con `{ id: '<uuid>', tipo: 'curso', titulo: '<curso>', cuerpo: '<markdown>', inicio: null, fin: null, abiertoOtrasProvincias: true, publicado: true, creadoEn: '<fecha>', actualizadoEn: '<fecha>' }`.
- **Entonces** se lee «Curso publicado» y el curso aparece en la vista previa pública renderizada con el mismo Markdown.
- Test e2e: `e2e/etapa-3/panel-cursos.spec.ts › «secretaría crea y publica un curso»`.

### H-3.6 — modificar un evento publicado

Trazabilidad: CA-3.2. Pantalla o pieza: /panel/cursos.

- **Dado** existe un evento ficticio publicado
- **Cuando** presidencia edita el texto y guarda usando el locator accesible `getByRole('button', { name: 'Guardar cambios' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/contenidos/{contenidoId}` (`updateContenido`, DTO `ContenidoCambios`) con el contenido actualizado.
- **Entonces** se lee «Evento actualizado» y la vista pública refleja el cambio después de invalidar la caché corta.
- Test e2e: `e2e/etapa-3/panel-cursos.spec.ts › «presidencia modifica un evento publicado»`.

### H-3.7 — despublicar con confirmación

Trazabilidad: CA-3.2. Pantalla o pieza: /panel/cursos.

- **Dado** existe un curso ficticio publicado
- **Cuando** secretaría elige despublicar usando el locator accesible `getByRole('button', { name: 'Despublicar' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/contenidos/{contenidoId}` (`updateContenido`) con `{ publicado: false }` aplicado.
- **Entonces** primero se abre confirmación que explica que deja de verse en público; después se lee «Contenido despublicado» y el detalle público devuelve 404 uniforme.
- Test e2e: `e2e/etapa-3/panel-cursos.spec.ts › «pide confirmación antes de despublicar»`.

### H-3.8 — ver vista previa antes de publicar

Trazabilidad: CA-3.2. Pantalla o pieza: /panel/cursos.

- **Dado** secretaría completó un borrador ficticio
- **Cuando** abre la vista previa usando el locator accesible `getByRole('button', { name: 'Ver vista previa' })`.
- **Y** la API simulada responde 200 en `GET /v1/contenidos/{contenidoId}` (`getContenido`) con el borrador; la vista previa no escribe y usa los datos del formulario renderizados con el mismo componente público.
- **Entonces** la vista coincide con la composición pública, sin HTML crudo, y conserva el estado de borrador hasta publicar.
- Test e2e: `e2e/etapa-3/panel-cursos.spec.ts › «muestra vista previa antes de publicar»`.

### H-3.9 — entender que las capacitaciones son abiertas

Trazabilidad: CA-3.3. Pantalla o pieza: /cursos.

- **Dado** un matriculado de otra provincia visita cursos
- **Cuando** lee el listado.
- **Y** la API simulada responde 200 en `listContenidosPublicos?tipo=curso` con `{ datos: [{ id: '<uuid>', tipo: 'curso', titulo: '<curso>', cuerpo: '<markdown>', inicio: null, fin: null, abiertoOtrasProvincias: true }], siguienteCursor: null }`.
- **Entonces** cada curso abierto muestra la etiqueta visible «Abierto a matriculados de otras provincias» y el filtro usa `abiertoOtrasProvincias`. La aserción accesible principal es `getByRole('heading', { name: 'Cursos y capacitaciones' })`.
- Test e2e: `e2e/etapa-3/cursos.spec.ts › «muestra a quién están dirigidas las capacitaciones»`.

### H-3.10 — retirar del padrón a quien deja de estar habilitado

Trazabilidad: CA-3.4. Pantalla o pieza: /padron.

- **Dado** una persona figuraba habilitada en una respuesta cacheada corta
- **Cuando** la API simulada cambia el dato y vence la caché usando el locator accesible `getByRole('searchbox', { name: 'Buscar por nombre o matrícula' })`.
- **Y** la API simulada responde primero 200 con `{ datos: [{ nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000' }], siguienteCursor: null }` y después 200 con `{ datos: [], siguienteCursor: null }` en `getPadronPublico`.
- **Entonces** el nombre deja de aparecer sin editar manualmente el padrón; la caché del frontend no supera los 60 segundos del backend.
- Test e2e: `e2e/etapa-3/padron-cache.spec.ts › «actualiza el padrón cuando cambia la habilitación»`.

### H-3.11 — editar autoridades y legislación desde el panel

Trazabilidad: CA-3.1. Pantalla o pieza: /panel/portal.

- **Dado** secretaría tiene permiso de portal
- **Cuando** edita una autoridad ficticia y guarda usando el locator accesible `getByRole('button', { name: 'Guardar contenido' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/contenidos/{contenidoId}` (`updateContenido`) con `Contenido` actualizado; `DELETE /v1/contenidos/{contenidoId}` es destructiva y exige confirmación.
- **Entonces** el cambio se confirma con «Contenido guardado» y se renderiza como Markdown sin HTML crudo.
- Test e2e: `e2e/etapa-3/panel-portal.spec.ts › «secretaría edita autoridades y legislación»`.

## 5. Reglas de negocio visibles en la UI

- **RN-3.1.** El padrón muestra solo lo que devuelve `getPadronPublico`; el backend ya filtra habilitados. La búsqueda usa `q` o `matricula` del contrato y el frontend no arma el padrón filtrando una lista privada.
- **RN-3.2.** El padrón nunca muestra teléfono, dirección, documento ni correo.
- **RN-3.3.** El contenido se guarda como Markdown sin HTML crudo y se renderiza con párrafos, encabezados y enlaces seguros.
- **RN-3.4.** Un contenido no publicado nunca aparece en público.
- **RN-3.5.** Fechas de cursos y eventos se formatean en la zona del tenant.
- **RN-3.6.** Si el Colegio no entregó autoridades o legislación, el vacío dice «El Colegio todavía no cargó …»; no se inventan textos ni nombres.
- **RN-3.7.** Publicar es una acción explícita; `ContenidoAlta.publicado` tiene borrador como valor por defecto.
- **RN-3.8.** La coincidencia entre legajo y padrón depende de invalidar `padron` y de una vida de caché corta, no de edición manual.

## 6. Pantallas y rutas

### Inicio público

- **Ruta y grupo:** `/`, grupo `(publico)`
- **Propósito:** orientar con las tres acciones principales, explicar cómo reconocer a un profesional matriculado y destacar próximas capacitaciones.
- **Quién:** Público.
- **Componentes:** navegación, bloque credencial explicativo, `Card` para acciones principales sin decoración repetida, lista breve de cursos.
- **Datos:** Contenido estático; próximas capacitaciones con `GET /v1/publico/{tenantSlug}/contenidos?tipo=curso&limite&cursor` (`listContenidosPublicos`, DTO objetivo `Pagina<ContenidoPublico>`, errores 400/429), cacheado como máximo 300 s.
- **Estados:**
  - Cargando: skeleton con la forma de encabezado institucional, las acciones principales y los contenidos destacados; no un spinner solo.
  - Vacío: Todavía no hay contenidos publicados para destacar en la portada.
  - Error: «No pudimos cargar la portada completa. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: las tres acciones principales se ven sin scroll y el bloque explica credencial y QR.
- **Acciones y feedback:** «Profesionales habilitados», «Verificar matrícula», «Reservar turno»; ninguna usa flecha decorativa.
- **Responsive:** Mobile: acciones apiladas; md: dos columnas para contenido institucional; lg: acciones en fila y lectura acotada.
- **Caché:** Contenido público cacheable como máximo 300 s con tag `contenidos:curso`.

### Padrón público

- **Ruta y grupo:** `/padron`, grupo `(publico)`
- **Propósito:** mostrar solo profesionales habilitados con la menor cantidad de datos.
- **Quién:** Público.
- **Componentes:** `Input` tipo search, lista simple, `Empty`, contador `aria-live`, `Skeleton`.
- **Datos:** `GET /v1/publico/{tenantSlug}/padron?q&matricula&limite=100` (`getPadronPublico`, DTO objetivo `Pagina<PadronItem { nombreCompleto, matricula }>` sin `id`; cambio propuesto en la spec del backend, etapa 3; hoy v1.yaml: array con `id`). Se pide desde el servidor con caché no mayor a 60 s.
- **Estados:**
  - Cargando: skeleton con la forma de buscador, el contador de resultados y filas con nombre y matrícula; no un spinner solo.
  - Vacío: No hay profesionales habilitados que coincidan con la búsqueda. Revise el nombre o la matrícula.
  - Error: «No pudimos cargar el padrón. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: lista nombre y matrícula de habilitados, sin paginar en el volumen esperado.
- **Acciones y feedback:** Búsqueda en servidor con `q` o `matricula` en la URL; contador anuncia resultados. No hay contacto ni acciones sobre personas.
- **Responsive:** Mobile: lista de filas grandes; md: tabla simple; lg/xl: contenido acotado para lectura.
- **Caché:** Caché pública no mayor a `max-age=60` con tag `padron`; se invalida al cambiar habilitación desde el panel. `noindex` por defecto hasta [P-33](../preguntas-abiertas.md).

### Autoridades

- **Ruta y grupo:** `/autoridades`, grupo `(publico)`
- **Propósito:** publicar quiénes integran las autoridades según material entregado por el Colegio.
- **Quién:** Público.
- **Componentes:** lista de contenido, `Empty`, `Separator`.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos?tipo=autoridad` (`listContenidosPublicos`, DTO objetivo `Pagina<ContenidoPublico>`; cuerpo Markdown sin HTML crudo).
- **Estados:**
  - Cargando: skeleton con la forma de las filas de cargo y nombre de las autoridades publicadas; no un spinner solo.
  - Vacío: Todavía no hay autoridades publicadas.
  - Error: «No pudimos cargar las autoridades. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: cada autoridad muestra cargo y nombre renderizados desde Markdown, sin datos personales de contacto si el contrato no los contempla.
- **Acciones y feedback:** Solo lectura; enlaces externos únicamente si el contenido los trae.
- **Responsive:** Una columna de lectura en todos los tamaños; filas con buen alto táctil si son enlaces.
- **Caché:** Público cacheable como máximo 300 s con tag `contenidos:autoridad`.

### Legislación

- **Ruta y grupo:** `/legislacion`, grupo `(publico)`
- **Propósito:** presentar normas y su fuente sin redactar textos legales inventados.
- **Quién:** Público.
- **Componentes:** lista de normas, `Button` como enlace a fuente, `Empty`.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos?tipo=legislacion` (`listContenidosPublicos`, DTO objetivo `Pagina<ContenidoPublico>`). La fuente se muestra solo si viene dentro del cuerpo Markdown; no se inventa campo mientras PA-3.2 esté abierta.
- **Estados:**
  - Cargando: skeleton con la forma de la lista de normas y sus enlaces de fuente cuando existen; no un spinner solo.
  - Vacío: Todavía no hay normas publicadas.
  - Error: «No pudimos cargar la legislación. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: cada norma muestra título y cuerpo Markdown; «Ver fuente» aparece solo cuando el enlace viene en el cuerpo.
- **Acciones y feedback:** Los enlaces externos se identifican como fuente y no se abren en marcos.
- **Responsive:** Una columna; botones de enlace de 48px en mobile.
- **Caché:** Público cacheable como máximo 300 s con tag `contenidos:legislacion`.

### Cursos

- **Ruta y grupo:** `/cursos`, grupo `(publico)`. **Actualización 2026-12-13:** el listado público de cursos y eventos se rediseñó como cartelera (referencia «Find Events» aprobada por el usuario): buscador por texto en cliente (la API pública no tiene `q`), chips de estado con conteo (todas/próximas/en curso/terminadas), actividad destacada, tarjetas con portada y panel lateral sticky con el resumen en escritorio (en móvil la tarjeta navega al detalle). Las tarjetas muestran la portada real cuando el contenido tiene imagen (`portadaUrl`, servida por el proxy interno `/api/publico/contenidos/[id]/portada`) y si no una portada ilustrada de marca con los acentos del tema. El detalle suma «Agregar a mi calendario» (descarga `.ics` generada en el navegador, RFC 5545) y «Compartir» (`navigator.share` o copia del enlace). El calendario mensual del listado público se retiró: los chips de estado y la cartelera lo reemplazan.
- **Propósito:** difundir capacitaciones publicadas y dejar claro que pueden interesar a matriculados de otras provincias.
- **Quién:** Público.
- **Componentes:** lista de contenido, `Card` solo cuando aporta separación, `Empty`, `Badge` textual para fecha si existe.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos?tipo=curso&abiertoOtrasProvincias&vigentes&limite&cursor` (`listContenidosPublicos`, DTO objetivo `Pagina<ContenidoPublico>`, errores 400/429).
- **Estados:**
  - Cargando: skeleton con la forma de la lista de cursos con título y fechas visibles; no un spinner solo.
  - Vacío: Todavía no hay cursos publicados.
  - Error: «No pudimos cargar los cursos. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: cada curso muestra título, fecha si existe, destinatarios si existen y enlace al detalle.
- **Acciones y feedback:** «Ver curso» navega al detalle público identificado por `id`.
- **Responsive:** Mobile: lista vertical; md: dos columnas; lg: grilla de lectura sin tarjetas idénticas decorativas.
- **Caché:** Público cacheable como máximo 300 s con tag `contenidos:curso`; metadata y Open Graph por página.

### Detalle de curso

- **Ruta y grupo:** `/cursos/[id]`, grupo `(publico)`
- **Propósito:** leer una capacitación completa en Markdown renderizado.
- **Quién:** Público.
- **Componentes:** `Breadcrumb`, `Article` semántico de producto, `Alert` para contenido no encontrado.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}` (`getContenidoPublico`, DTO `ContenidoPublico`, `404 NO_ENCONTRADO` uniforme; propuesto en la spec del backend, etapa 3; hoy v1.yaml: no existe).
- **Estados:**
  - Cargando: skeleton con la forma de título del curso y los párrafos del contenido; no un spinner solo.
  - Vacío: No aplica: un enlace sin contenido devuelve «no encontrado», no un listado vacío.
  - Error: «No pudimos cargar el curso. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: se lee título y cuerpo Markdown renderizado; fecha, lugar y destinatarios solo si vienen en el contenido o campos definidos.
- **Acciones y feedback:** Volver a cursos. No hay inscripción porque no es alcance acordado.
- **Responsive:** Una columna `max-w-prose` en todos los tamaños.
- **Caché:** Público cacheable como máximo 300 s con invalidación por contenido; 404 no cacheable largo.

### Eventos

- **Ruta y grupo:** `/eventos`, grupo `(publico)`
- **Propósito:** difundir eventos publicados.
- **Quién:** Público.
- **Componentes:** lista de eventos, `Empty`, `Badge` textual para fecha.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos?tipo=evento&abiertoOtrasProvincias&vigentes&limite&cursor` (`listContenidosPublicos`, DTO objetivo `Pagina<ContenidoPublico>`, errores 400/429).
- **Estados:**
  - Cargando: skeleton con la forma de la lista de eventos con título y fechas visibles; no un spinner solo.
  - Vacío: Todavía no hay eventos publicados.
  - Error: «No pudimos cargar los eventos. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: cada evento muestra título y fechas; lugar solo si viene en el cuerpo Markdown.
- **Acciones y feedback:** «Ver evento» navega al detalle público identificado por `id`.
- **Responsive:** Igual que cursos, mobile-first.
- **Caché:** Público cacheable como máximo 300 s con tag `contenidos:evento`.

### Detalle de evento

- **Ruta y grupo:** `/eventos/[id]`, grupo `(publico)`
- **Propósito:** leer el evento completo y sus datos de fecha/lugar.
- **Quién:** Público.
- **Componentes:** `Breadcrumb`, `Article` de producto, JSON-LD `Event` si hay fecha y lugar.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}` (`getContenidoPublico`, DTO `ContenidoPublico`, `404` uniforme; propuesto en la spec del backend, etapa 3; hoy v1.yaml: no existe).
- **Estados:**
  - Cargando: skeleton con la forma de título del evento y los párrafos del contenido; no un spinner solo.
  - Vacío: No aplica: un enlace sin contenido devuelve «no encontrado», no un listado vacío.
  - Error: «No pudimos cargar el evento. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: se lee el evento en Markdown renderizado, sin HTML crudo inyectado.
- **Acciones y feedback:** Volver a eventos.
- **Responsive:** Una columna de lectura.
- **Caché:** Caché pública no mayor a `max-age=300`; Open Graph por evento.

### Editor de cursos y eventos

- **Ruta y grupo:** `/panel/sitio-publico` con la pestaña Cursos o Eventos (`?tipo=`), grupo `(panel)`. **Actualización 2026-12-11:** «Cursos y eventos» y «Portal» se unificaron en la sección «Sitio público» con pestañas por tipo; `/panel/cursos` y `/panel/portal` redirigen conservando los parámetros. La edición de un curso o evento suma la sección «Portada»: muestra la imagen actual y permite subirla o reemplazarla (contexto `contenidos/curso` o `contenidos/evento` según el tipo, `entidadTipo=contenido`, solo imágenes; el backend valida la correspondencia contexto↔tipo y toma la imagen más reciente como portada). El listado del panel muestra la miniatura de cada contenido. Autoridades y legislación no tienen portada.
- **Propósito:** crear, editar, publicar o despublicar cursos y eventos sin ayuda técnica.
- **Quién:** `presidencia` y `secretaria`; `tesoreria` a definir.
- **Componentes:** `Field`, `Input`, `Textarea`, `Select` tipo, `Tabs` borradores/publicados, `Button`, `AlertDialog`, vista previa de producto.
- **Datos:** `GET /v1/contenidos?tipo&publicado&limite&cursor` (`listContenidos`, DTO `Pagina<Contenido>`), `POST /v1/contenidos` (`createContenido`, DTO `ContenidoAlta { tipo, titulo, cuerpo?, inicio?, fin?, abiertoOtrasProvincias?, publicado? }`, 201, 400/401/403), `GET /v1/contenidos/{contenidoId}` (`getContenido`, 200 `Contenido`, 404), `PATCH /v1/contenidos/{contenidoId}` (`updateContenido`, DTO `ContenidoCambios` con al menos un campo; publicar/despublicar con `publicado`, 400/403/404) y `DELETE /v1/contenidos/{contenidoId}` (`deleteContenido`, 204, destructiva). Propuestos en la spec del backend, etapa 3; hoy v1.yaml: solo existe alta incompleta de contenidos.
- **Estados:**
  - Cargando: skeleton con la forma de las pestañas de borradores y publicados, la lista y el formulario de edición; no un spinner solo.
  - Vacío: Todavía no hay borradores ni contenidos publicados. Cree el primero.
  - Error: «No pudimos cargar los cursos y eventos del panel. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: el formulario es de una columna y la vista previa reproduce la página pública.
- **Acciones y feedback:** «Guardar borrador» y «Publicar curso» o «Publicar evento» son acciones explícitas con toast. Despublicar usa confirmación; eliminar es destructiva con `AlertDialog`.
- **Responsive:** Mobile: formulario y acciones fijas abajo; md: formulario y vista previa en dos columnas; lg: vista previa sticky.
- **Caché:** Invalida tags `contenidos:curso` o `contenidos:evento` después de publicar; escritura sin caché.

### Contenido institucional del portal

- **Ruta y grupo:** `/panel/sitio-publico` con las pestañas Autoridades y Legislación (`?tipo=autoridad` o `?tipo=legislacion`), grupo `(panel)`. **Actualización 2026-12-11:** se unificó con cursos y eventos en «Sitio público»; `/panel/portal` redirige conservando el tipo.
- **Propósito:** administrar autoridades y legislación.
- **Quién:** `presidencia` y `secretaria`; demás a definir.
- **Componentes:** `Tabs` autoridades/legislación, `Field`, `Textarea`, `Input` de fuente, `AlertDialog`, vista previa.
- **Datos:** Mismo CRUD objetivo de contenidos: `listContenidos`, `createContenido`, `getContenido`, `updateContenido` y `deleteContenido`; el cuerpo es Markdown y se edita en `Textarea` con vista previa usando el mismo renderizador público.
- **Estados:**
  - Cargando: skeleton con la forma de las pestañas de autoridades y legislación, el editor y la vista previa; no un spinner solo.
  - Vacío: Todavía no hay contenido institucional cargado. Cree la primera autoridad o norma.
  - Error: «No pudimos cargar el contenido institucional. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se puede revisar el Markdown renderizado antes de publicar.
- **Acciones y feedback:** Publicar y despublicar con textos explícitos; el editor es `Textarea` Markdown y la vista previa usa el mismo renderizador público sin HTML crudo.
- **Responsive:** Mobile: una columna y acciones abajo; md: vista previa al costado.
- **Caché:** Invalida tags de contenido al publicar; sin caché privada.

## 7. Flujos y formularios

### Publicación de curso o evento

1. Secretaría o presidencia abre `/panel/cursos`.
2. Elige tipo `curso` o `evento`.
3. Completa título y cuerpo Markdown, con ayuda corta de formato; las fechas usan `inicio` y `fin`, y lugar/destinatarios solo si van en el cuerpo.
4. Revisa la vista previa, que usa la misma composición visual pública.
5. Publica con un botón explícito. El feedback es «Curso publicado» o «Evento publicado».
6. La Server Action invalida `contenidos:curso` o `contenidos:evento`.

Editar guarda con `updateContenido`; publicar o despublicar cambia `publicado` por PATCH; eliminar exige confirmación destructiva. No se simula éxito.

### Autoridades y legislación

El panel permite cargar Markdown. La fuente se escribe como enlace dentro del cuerpo mientras PA-3.2 esté abierta; los enlaces externos se validan como URL absoluta y salen con `rel="noopener noreferrer"`. En público se lee «Ver fuente».

### Búsqueda del padrón

La búsqueda consulta la API con `q` o `matricula`; ambos filtros quedan en la URL. El contador de resultados está en `aria-live="polite"` y «Cargar más» aparece solo si hay cursor.

## 8. Experiencia de uso

El portal tiene que parecer institucional y no un panel técnico. La portada prioriza tres acciones concretas. El bloque «Cómo reconocer a un profesional matriculado» reutiliza la credencial como elemento de marca y explica el QR en lenguaje simple.

Para secretaría y presidencia, publicar no exige conocer HTML ni pedir cambios de código. La vista previa evita sorpresas. Los botones de acción quedan fijos abajo en mobile para no perderlos tras un texto largo.

Los listados públicos son de lectura, no un catálogo de tarjetas idénticas. Se usa borde, espacio y tipografía para separar; las sombras quedan reservadas según la etapa 0.

## 9. Seguridad y privacidad

- El padrón y contenidos públicos no incluyen datos de contacto personales salvo que el Colegio decida institucionalmente publicarlos y el contrato los modele; hoy no lo hace.
- Contenido cargado por el panel se renderiza como Markdown sin HTML crudo. Sin `dangerouslySetInnerHTML` ni `rehype-raw`.
- Enlaces externos no heredan tokens de verificación ni información interna.
- `/padron` queda `noindex` por defecto hasta [P-33](../preguntas-abiertas.md).
- Las rutas del panel tienen guardias en servidor.
- La invalidación de caché no expone borradores: el tag afecta solo contenido ya publicado.

## 10. Requisitos no funcionales

Esta es la etapa que más usa SEO: título y descripción por página, `metadataBase`, Open Graph por curso/evento, JSON-LD `Organization` en `/` y `Event` para cursos/eventos cuando haya fecha y lugar; sitemap con rutas públicas.

Las páginas públicas usan caché con tags y vidas no superiores a las del backend (`max-age=60` padrón, `max-age=300` contenidos). El LCP de `/` es el título, no una imagen héroe pesada. Las imágenes institucionales, si aparecen, usan `next/image` con dimensiones.

Accesibilidad: buscador con nombre accesible, contador anunciado, objetivos táctiles y contraste de la etapa 0. No se usa color como único indicador de publicado/borrador.

## 11. Estrategia de tests

- e2e por historia.
- axe en todas las páginas públicas y del panel de contenidos.
- Visual en tres viewports de portada, padrón, curso, evento y editor.
- Test específico de CA-3.4: la API simulada cambia la habilitación y el padrón deja de mostrar a la persona tras invalidación o vencimiento de caché.
- Unitarios del renderizador Markdown: no permite HTML crudo, enlaces externos llevan `rel="noopener noreferrer"` y encabezados arrancan en h2.

## 12. Dependencias

Depende de la etapa 1 porque el padrón refleja habilitación de legajos. Depende del backend etapa 3 para padrón, contenidos públicos, detalle público y CRUD privado propuesto en su spec. La publicación de esos cambios en v1.yaml sigue pendiente.

## 13. Riesgos y mitigaciones

| Riesgo                                                 | Mitigación                                                                                         |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| El portal queda en Google Sites.                       | Mantener condición de alcance y reducir implementación al padrón si esa respuesta sale.            |
| El YAML publicado todavía no incluye el CRUD objetivo. | Mocks alineados a la spec del backend; esperar publicación antes de implementar contra producción. |
| Datos institucionales no entregados.                   | Vacíos claros y ninguna redacción inventada.                                                       |
| Padrón indexado sin decisión.                          | `noindex` por defecto hasta [P-33](../preguntas-abiertas.md).                                      |
| Caché pública desactualizada.                          | Vida corta, tags e invalidación desde acciones del panel.                                          |

## 14. Preguntas abiertas

- [P-3](../preguntas-abiertas.md): portal propio o Google Sites.
- [P-32](../preguntas-abiertas.md): publicación en v1.yaml del CRUD de contenidos propuesto por el backend.
- [P-33](../preguntas-abiertas.md): indexación del padrón.
- [P-39](../preguntas-abiertas.md): título profesional en el padrón.
- PA-3.1: orden y cargo de autoridades.
- PA-3.2: fuente/enlace estructurado de cada norma; mientras tanto el enlace va dentro del Markdown.
- PA-3.3 / [P-39](../preguntas-abiertas.md): título profesional en el padrón.
- PA-3.4: imágenes de contenidos.
- [P-42](../preguntas-abiertas.md): resuelta el 2026-12-08; verificación, disponibilidad y reserva salen del navegador (PA-0.10 del backend).

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                               | Terminado cuando                                                            |
| ------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| T-3.01 | Completar `/` con bloque de reconocimiento de credencial y próximas capacitaciones.                       | Visual en tres viewports y test de las tres acciones verdes.                |
| T-3.02 | Implementar `/padron` con endpoint real, búsqueda en servidor y contador accesible.                       | Tests de padrón verdes y ausencia de datos de contacto verificada.          |
| T-3.03 | Implementar `/autoridades` con vacío claro.                                                               | Test público verde.                                                         |
| T-3.04 | Implementar `/legislacion` con fuentes enlazadas.                                                         | Test de enlace «Ver fuente» verde.                                          |
| T-3.05 | Implementar `/cursos` y `/eventos` con listas públicas.                                                   | Tests de listado y vacío verdes.                                            |
| T-3.06 | Implementar `/cursos/[id]` y `/eventos/[id]` con `getContenidoPublico`.                                   | Las rutas muestran detalle y 404 uniforme en e2e.                           |
| T-3.07 | Construir editor de cursos/eventos con validación y vista previa igual a la pública.                      | Test de crear y publicar verde.                                             |
| T-3.08 | Implementar edición y publicar/despublicar con `updateContenido`; baja destructiva con `deleteContenido`. | Tests de edición, despublicación y confirmación destructiva verdes.         |
| T-3.09 | Construir `/panel/portal` para autoridades y legislación.                                                 | Test de contenido institucional verde dentro de lo que el contrato permita. |
| T-3.10 | Implementar invalidación de tags de caché pública tras publicar y caché corta del padrón.                 | Test de CA-3.4 verde.                                                       |
| T-3.11 | Agregar SEO de esta etapa: metadatos, Open Graph y JSON-LD `Event` cuando haya fecha y lugar.             | Inspección del HTML y build verdes.                                         |
| T-3.12 | Actualizar `mapa-del-sitio.md`, `integracion-api.md` y `backlog.md` si cambian rutas o contrato.          | Documentos alineados con la spec.                                           |
| T-3.13 | Prueba de aceptación y capacitación breve con el Colegio.                                                 | Checklist fuera de git completo.                                            |
| T-3.14 | Instalar y configurar un renderizador Markdown sin HTML crudo, con vista previa compartida.               | El HTML peligroso no se renderiza y los encabezados empiezan en h2.         |

## 16. Actualización 2026-12-14 — matriculación de recién egresados, rol institucional, verificación pública y especialidades diferidas

Origen: [reunión del 2026-12-13](../referencias/reunion-2026-12-13.md), requerimientos 2, 3 y 5, más la decisión de especialidades diferidas. Mandan el contrato y las reglas del backend: [spec de la etapa 3 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-3-portal-publico.md) (RN-3.10 a RN-3.23 y HU-3.8 a HU-3.13) y [ADR 0022 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/adr/0022-especialidades-diferidas-en-perfiles.md). Las quejas y sugerencias quedan en el [anexo propio](etapa-3-anexo-quejas-y-sugerencias.md) y en el [ADR 0010](../adr/0010-quejas-y-sugerencias-solo-para-directivos.md). La decisión de interfaz sobre especialidades queda en el [ADR 0011](../adr/0011-especialidades-diferidas-en-perfiles-publicos.md).

**Esta sección manda donde una sección anterior difiera.** En particular: la portada ya no se limita a tres acciones de lectura; la explicación de verificación pasa de tres a cuatro pasos; `/verificar` ya no puede decir que no hay forma de consultar una matrícula sin el QR, porque el paso 4 remite al padrón; y ninguna vista de perfil o legajo muestra especialidades.

Condición de alcance vigente: si [P-3](../preguntas-abiertas.md) deja el portal institucional en Google Sites, la implementación de esta actualización se reduce al formulario público de solicitud, al aviso de verificación donde exista esa página y a la gestión interna de solicitudes. No se crea un portal duplicado para cumplirla.

### 16.1 Contrato asumido del backend

El frontend consume exactamente estos endpoints; no inventa otro recurso ni consulta pública de estado:

| Método | Ruta                                                   | Uso en el frontend                                                                           | Cache    |
| ------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- | -------- |
| POST   | `/v1/publico/{tenantSlug}/solicitudes-matriculacion`   | Envío del formulario público, directo desde el navegador, sin cuenta y con `Idempotency-Key` | no-store |
| GET    | `/v1/solicitudes-matriculacion`                        | Listado interno del panel, con query `estado`, `limite`, `cursor`                            | no-store |
| GET    | `/v1/solicitudes-matriculacion/{solicitudId}`          | Detalle interno completo                                                                     | no-store |
| POST   | `/v1/solicitudes-matriculacion/{solicitudId}/resolver` | Resolución interna `aprobada`, `observada` o `rechazada`                                     | no-store |

DTOs que manda el backend: `SolicitudMatriculacionAlta { nombreCompleto, email, telefono, documentos: [{ tipo, detalle? }] }`; `SolicitudMatriculacion { id, nombreCompleto, email, telefono, estado, documentos, motivoResolucion, profesionalId?, creadoEn, resueltaEn? }`; `SolicitudMatriculacionResolucion { resolucion, motivo?, matricula? }`. La respuesta del envío público es solo `{ "recibida": true }`.

Permisos exactos del backend: `solicitud_matriculacion.registrar` para el envío público (lo ejerce cualquier visitante por ser ruta `@Publico`), `solicitud_matriculacion.leer` para listado y detalle, y `solicitud_matriculacion.resolver` para resolver. El frontend no renombra estos códigos ni los infiere del rol: los normaliza tal como llegan en `/v1/auth/me`. Presidencia y secretaría son los roles previstos por la matriz del backend; tesorería no accede y administrador_institucion queda pendiente de la comisión.

El envío público sale del navegador con el mismo patrón de la verificación del QR: sin token, sin cookies y con `referrerPolicy: "no-referrer"`. No pasa por una Server Action que convierta al servidor de Next en la IP cliente, porque el throttler `formulario` del backend es por IP de la visitante. La llamada lleva `X-Request-Id` como el resto del cliente y cualquier error visible conserva «Código para soporte: `<requestId>`».

### 16.2 Historias de usuario agregadas

#### H-3.12 — encontrar el llamado a matricularse

Trazabilidad: CA-3.5. Pantalla: `/`.

- **Dado** una persona que terminó la carrera de podología y todavía no tiene cuenta
- **Cuando** abre la portada `/` en un teléfono
- **Entonces**, inmediatamente después de la franja de estadísticas del hero y antes de la sección «El Colegio», ve una sección destacada con el encabezado exacto «¿Terminó la carrera de podología?» y el enlace accesible `getByRole('link', { name: 'Quiero matricularme' })`.
- **Y cuando** activa ese enlace, **entonces** navega a `/matricularme`, no al PDF de requisitos ni a una cuenta de ingreso.
- Test e2e: `e2e/etapa-3/matriculacion.spec.ts › «la portada lleva al formulario de solicitud»`.

#### H-3.13 — enviar una solicitud válida sin crear cuenta

Trazabilidad: CA-3.5. Pantalla: `/matricularme`.

- **Dado** una persona completa el formulario con datos ficticios: nombre `Ana Ejemplo`, correo `persona@ejemplo.invalid`, teléfono `+540000000000` y dos documentos declarados, `título` y `diploma`
- **Cuando** activa `getByRole('button', { name: 'Enviar solicitud de matriculación' })`
- **Y** la API simulada recibe `POST /v1/publico/{tenantSlug}/solicitudes-matriculacion` con el cuerpo exacto `nombreCompleto`, `email`, `telefono`, `documentos` y una cabecera `Idempotency-Key` UUID, sin DNI, sin archivos y sin cookies
- **Y** responde 201 `{ "recibida": true }`
- **Entonces** la pantalla reemplaza el formulario por el mensaje exacto «Recibimos su solicitud de matriculación. El Colegio se comunicará con usted por el correo electrónico o el teléfono que declaró. Esta solicitud no tiene consulta de estado en línea.»
- **Y** no se muestra ningún id de solicitud ni un enlace de seguimiento.
- Test e2e: `e2e/etapa-3/matriculacion.spec.ts › «envía una solicitud válida sin cuenta»`.

#### H-3.14 — validar, reintentar sin duplicar y frenar abuso

Trazabilidad: CA-3.5. Pantalla: `/matricularme`.

- **Dado** un teléfono sin código de país o un correo inválido
- **Cuando** la persona intenta enviar
- **Entonces** el formulario marca el error junto al campo, muestra el resumen «Revise los datos marcados y vuelva a intentarlo.» y no sale ninguna llamada de red.
- **Y dado** una llamada que quedó sin confirmación por un corte de red, **cuando** la persona reintenta sin cambiar datos, **entonces** el navegador reutiliza la misma `Idempotency-Key`; si edita cualquier campo, se genera una clave nueva antes del próximo envío.
- **Y cuando** la API simulada responde 429 `DEMASIADAS_SOLICITUDES`, **entonces** se lee «Se alcanzó el límite de envíos desde esta conexión. Espere e intente más tarde.» con el código para soporte, sin CAPTCHA ni pantalla de castigo.
- Test e2e: `e2e/etapa-3/matriculacion.spec.ts › «valida, reintenta con idempotencia y muestra el límite»`.

#### H-3.15 — no exponer estado ni solicitudes en público

Trazabilidad: CA-3.5. Pantalla: `/matricularme` y rutas públicas.

- **Dado** una solicitud ya enviada
- **Cuando** la persona vuelve a recorrer la portada, `/matricularme`, `/padron` o `/verificar`
- **Entonces** no existe enlace, buscador ni ruta del frontend para consultar esa solicitud; el éxito del envío ya le explicó que no hay consulta en línea.
- **Y** el contrato simulado no contiene ninguna ruta pública de listado o detalle de solicitudes.
- Test e2e: `e2e/etapa-3/matriculacion.spec.ts › «no ofrece seguimiento público»`.

#### H-3.16 — ver solicitudes solo con permiso

Trazabilidad: CA-3.5. Pantalla: `/panel/solicitudes-matriculacion`.

- **Dado** presidencia con `solicitud_matriculacion.leer` y dos solicitudes ficticias en estados `nueva` y `observada`
- **Cuando** abre `/panel/solicitudes-matriculacion?estado=nueva`
- **Y** la API simulada responde 200 en `GET /v1/solicitudes-matriculacion?estado=nueva` con `Pagina<SolicitudMatriculacion>`
- **Entonces** la lista muestra nombre, fecha de ingreso, estado textual y cantidad de documentos declarados, sin correo ni teléfono en las filas.
- **Y cuando** abre una fila, **entonces** el detalle muestra contacto y documentos completos solo dentro del panel.
- **Y dado** tesorería sin el permiso, **cuando** abre la misma URL, **entonces** el menú nunca mostró el enlace y la página responde «No tiene permiso para ver esta sección. Código para soporte: `<requestId>`» sin datos.
- Test e2e: `e2e/etapa-3/panel-solicitudes-matriculacion.spec.ts › «lista y detalla solicitudes solo con permiso»`.

#### H-3.17 — aprobar e iniciar el legajo

Trazabilidad: CA-3.5. Pantalla: `/panel/solicitudes-matriculacion/[solicitudId]`.

- **Dado** presidencia con `solicitud_matriculacion.resolver` y una solicitud `nueva` u `observada`
- **Cuando** elige «Aprobar e iniciar el legajo», completa la matrícula ficticia `MP-0000` y confirma
- **Y** la API simulada responde 200 en `POST /v1/solicitudes-matriculacion/{solicitudId}/resolver` con `estado: 'aprobada'` y `profesionalId: '<uuid>'`
- **Entonces** se lee «Solicitud aprobada. El legajo quedó creado en estado pendiente.», aparece el enlace «Ver legajo» y el formulario de resolución queda cerrado porque la solicitud es final.
- **Y** junto al enlace se recuerda: «La habilitación y la credencial siguen el circuito habitual de documentación.»
- Test e2e: `e2e/etapa-3/panel-solicitudes-matriculacion.spec.ts › «aprueba e inicia el legajo pendiente»`.

#### H-3.18 — observar, rechazar y respetar la finalidad

Trazabilidad: CA-3.5. Pantalla: `/panel/solicitudes-matriculacion/[solicitudId]`.

- **Dado** secretaría con `solicitud_matriculacion.resolver` y una solicitud `nueva`
- **Cuando** intenta observar sin motivo
- **Entonces** el error «Escriba el motivo para contactar a la persona.» queda junto al campo y no hay llamada de red.
- **Y cuando** envía `{"resolucion":"observada","motivo":"Falta acreditar el diploma"}` y la API responde 200
- **Entonces** se lee «Solicitud observada. Contacte a la persona por el correo electrónico o el teléfono declarados.»
- **Y dado** una solicitud ya `aprobada` o `rechazada`, **cuando** la API simulada responde 409 `SOLICITUD_YA_RESUELTA` a un nuevo intento, **entonces** se lee «Esta solicitud ya fue resuelta. Actualice la pantalla para ver su estado.»
- Test e2e: `e2e/etapa-3/panel-solicitudes-matriculacion.spec.ts › «observa, rechaza y bloquea una resuelta»`.

#### H-3.19 — entender que el Colegio regula y no es una escuela

Trazabilidad: CA-3.6. Pantalla: `/` y pie público.

- **Dado** una persona que busca dónde estudiar podología
- **Cuando** lee la sección «El Colegio» de la portada
- **Entonces** el primer párrafo dice exactamente: «El Colegio de Podólogos de la Provincia de Jujuy es el ente regulador provincial de la profesión. No es una escuela ni una institución educativa: no dicta la carrera de podología ni otorga títulos de grado.»
- **Y** el pie público resume exactamente: «Ente regulador provincial de la profesión. No es una escuela.»
- Test e2e: `e2e/etapa-3/contenido-institucional.spec.ts › «aclara que el Colegio regula y no es una escuela»`.

#### H-3.20 — avisar cómo verificar antes de atenderse

Trazabilidad: CA-3.6. Pantalla: `/`, `/verificar` y `/padron`.

- **Dado** una persona que va a iniciar una atención
- **Cuando** llega al bloque de verificación de la portada o a `/verificar`
- **Entonces** lee la introducción exacta «La verificación es pública, gratuita y no exige registrarse.» y una lista numerada de cuatro pasos:
  1. «Pida al profesional su credencial del Colegio.»
  2. «Escanee el código QR de la credencial con el teléfono o abra la dirección de verificación.»
  3. «Compruebe que la verificación confirme la habilitación y que el nombre y la matrícula coincidan con quien atiende.»
  4. «Si tiene dudas, busque la matrícula en el padrón público.»
- **Y** el renglón de ley se maqueta como «El Colegio fue creado por la Ley N.º [número de ley pendiente] de la Provincia de Jujuy.»; ese marcador nunca sale en producción mientras PA-3.13 esté abierta.
- Test e2e: `e2e/etapa-3/contenido-institucional.spec.ts › «muestra los cuatro pasos de verificación»`.

#### H-3.21 — no mostrar especialidades ni localidad en perfiles

Trazabilidad: CA-3.4, CA-3.6 indirecta y [ADR 0011](../adr/0011-especialidades-diferidas-en-perfiles-publicos.md). Pantalla: `/profesionales/[profesionalId]`, ficha interna y «Mi legajo».

- **Dado** una respuesta simulada heredada que todavía incluye la clave `especialidades` y una localidad dentro de datos internos
- **Cuando** una persona abre el perfil público y un rol autorizado abre la ficha o «Mi legajo»
- **Entonces** ninguna pantalla muestra encabezado, insignia, lista vacía, texto «Sin especialidades», filtro ni dato de localidad alimentado por esa clave; el adaptador del perfil público copia solo los campos permitidos y descarta el resto.
- **Y** el formulario de alta/edición del legajo no ofrece el campo «Especialidades».
- Test e2e: `e2e/etapa-3/perfil-publico.spec.ts › «omite especialidades y localidad»` y Vitest del adaptador con una respuesta contaminada.

### 16.3 Reglas visibles agregadas

- **RN-3.10 — llamado a matricularse.** La portada tiene una sección propia inmediatamente después de la franja de estadísticas del hero y antes de «El Colegio». Texto exacto: rótulo «Matriculación», encabezado «¿Terminó la carrera de podología?», cuerpo «Si quiere ejercer en la provincia de Jujuy, puede iniciar aquí su solicitud de matriculación. Vamos a pedirle su nombre, un correo electrónico, un teléfono y qué documentos de respaldo declara presentar.» y enlace «Quiero matricularme» hacia `/matricularme`. El enlace mide al menos 48px de alto y ocupa todo el ancho disponible en mobile hasta un máximo razonable en escritorio.
- **RN-3.11 — formulario sin cuenta.** `/matricularme` envía solo `nombreCompleto`, `email`, `telefono` y `documentos` al endpoint público del backend. No pide DNI, domicilio, fecha de nacimiento, cuenta, contraseña ni archivos. La validación del cliente anticipa formato, pero el 400 del backend siempre manda.
- **RN-3.12 — anti-abuso sin CAPTCHA.** La interfaz no agrega CAPTCHA ni desafío propio. Usa una `Idempotency-Key` UUID generada en el navegador, bloquea el botón durante el envío, conserva la clave para reintentar el mismo cuerpo tras una falla de red y la regenera cuando cambia cualquier campo, después de un 409 `IDEMPOTENCIA_CONFLICTO` o al empezar otra solicitud.
- **RN-3.13 — documentos declarados.** La sección se titula «Documentos que declara presentar». Texto exacto de ayuda: «En esta primera etapa no se adjuntan archivos. Indique qué documentos puede presentar; el Colegio se comunicará con usted para indicarle cómo entregarlos.» Hay entre 1 y 10 filas. Cada fila es un `fieldset` con «Tipo de documento» (2 a 60 caracteres) y «Detalle (opcional)» (máximo 300). La ayuda de tipo dice «Ejemplos: título, diploma. La lista definitiva la confirma el Colegio.» porque PA-3.17 sigue abierta; no se hardcodea un catálogo inventado.
- **RN-3.14 — sin seguimiento público.** No existe `/matricularme/estado`, buscador por correo, comprobante descargable ni enlace de seguimiento. La respuesta 201 no contiene id y el frontend no inventa uno. La comunicación posterior queda fuera del sistema, por el correo o teléfono declarados.
- **RN-3.15 — estados internos.** El panel representa textualmente `nueva` como «Nueva», `observada` como «Observada», `aprobada` como «Aprobada» y `rechazada` como «Rechazada». Las transiciones ofrecidas son exactamente las del backend: desde `nueva`, observar, aprobar o rechazar; desde `observada`, aprobar o rechazar; los estados finales no ofrecen acción.
- **RN-3.16 — aprobar no habilita.** La aprobación solo inicia el legajo en estado `pendiente`. La interfaz nunca dice que la persona ya está habilitada ni que ya tiene credencial: ambas siguen dependiendo de la documentación de la etapa 1.
- **RN-3.17 — permisos finos.** El menú y la ruta `/panel/solicitudes-matriculacion` exigen `solicitud_matriculacion.leer`; el formulario de resolución solo se renderiza con `solicitud_matriculacion.resolver`. Si el backend responde 403 igualmente, gana el backend. «A definir» es denegado.
- **RN-3.18 — lectura registrada.** Tanto el listado como el detalle muestran la nota visible «Las consultas de esta sección quedan registradas.» porque contienen datos personales de personas que aún no son matriculadas.
- **RN-3.19 — sin gestión de borrado en esta iteración.** El frontend no ofrece eliminar ni restaurar solicitudes porque el backend no publicó endpoints de borrado para este recurso en su actualización. La retención y el descarte son operativos y dependen de PA-3.17.
- **RN-3.20 — ente regulador.** El texto largo y el resumen del pie son los exactos de H-3.19. No se agregan cursos de grado, carreras ni instituciones educativas al contenido, porque el Colegio no las dicta.
- **RN-3.21 — aviso de información pública.** El aviso usa una sola fuente de texto compartida entre portada, `/verificar`, `/verificar/[token]` y `/padron` para que los cuatro pasos no diverjan. La plantilla de ley es «El Colegio fue creado por la Ley N.º `{NUMERO_DE_LEY}` de la Provincia de Jujuy.»; en maquetas `{NUMERO_DE_LEY}` se representa `[número de ley pendiente]`. Mientras PA-3.13 esté abierta, la oración completa no se publica y ninguna pantalla nueva agrega un número de ley. Las apariciones preexistentes del dato en `SITIO.ley` son deuda editorial a reconciliar con PA-3.13, no evidencia de que el dato esté confirmado.
- **RN-3.22 — especialidades omitidas.** Ninguna vista pública, interna o propia muestra especialidades antes de la etapa 9. Tampoco se muestra una sección vacía, un valor fijo «podología general» ni un filtro. La implementación retira la copia de esa clave en adaptadores y la prop de componentes; si una respuesta heredada la trae, se descarta. El detalle completo está en el [ADR 0011](../adr/0011-especialidades-diferidas-en-perfiles-publicos.md).
- **RN-3.23 — localidad no visible.** Ni `/padron` ni `/profesionales/[profesionalId]` muestran la localidad del matriculado hasta PA-3.14. Si aparece dentro de un objeto de datos internos, no se copia al perfil público ni se usa como filtro.

### 16.4 Pantallas y rutas nuevas o modificadas

#### Portada pública (modificada)

- **Ruta y grupo:** `/`, grupo `(publico)`.
- **Cambios:** se inserta la sección «Matriculación» de RN-3.10 después de la franja de estadísticas del hero; se agrega el párrafo de ente regulador en «El Colegio»; la sección «Cómo verificar una credencial» incorpora el aviso de RN-3.21 y pasa a cuatro pasos. Orden resultante: hero con franja de estadísticas, matriculación, El Colegio, Funciones, verificación, banner de verificación, próximas capacitaciones, preguntas frecuentes y accesos rápidos.
- **Delta frente a lo implementado en dev:** el hero conserva sus tres acciones actuales y no gana un cuarto botón; el CTA nuevo es una sección propia para no romper la lectura mobile. La sección actual de verificación tiene tres pasos y no empieza pidiendo la credencial: se reemplaza su contenido, no se duplica un segundo bloque. Los tests existentes de portada que dependen del h1 y de los enlaces del hero no deberían romperse; sí cambian las aserciones de pasos.
- **Accesibilidad:** un solo `h1` sigue siendo el nombre del Colegio; la sección nueva usa `h2`; el enlace principal tiene nombre accesible exacto y foco de 3px; no se usa color como única jerarquía.

#### Formulario público de solicitud de matriculación

- **Ruta y grupo:** `/matricularme`, grupo `(publico)`.
- **Propósito:** iniciar la solicitud de matriculación de una persona recién egresada, sin cuenta.
- **Quién:** público.
- **Título visible:** «Solicitar matriculación».
- **Introducción exacta:** «Complete estos datos para iniciar su solicitud. Los datos que envía se usan solo para gestionar su matriculación en el Colegio.»
- **Componentes:** un formulario de una columna con `Field`, `Input`, contador de caracteres, filas repetibles de documentos, botón principal y panel de éxito. No hay `input type="file"` ni captcha.
- **Campos visibles exactos:**

| Etiqueta visible     | Campo del contrato      | Regla de interfaz                                                                                                                                                                                                                                           |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| «Nombre completo»    | `nombreCompleto`        | requerido, 2 a 200, `autocomplete="name"`                                                                                                                                                                                                                   |
| «Correo electrónico» | `email`                 | requerido, `type="email"`, máximo 254, `autocomplete="email"`                                                                                                                                                                                               |
| «Teléfono»           | `telefono`              | requerido, `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`; ayuda «Incluya el código de país. Ejemplo ficticio: +540000000000.»; se quitan espacios, guiones y paréntesis antes de validar, pero nunca se agrega un código que la persona no escribió |
| «Tipo de documento»  | `documentos[n].tipo`    | requerido en cada fila, 2 a 60, texto libre con ejemplos mientras PA-3.17 esté abierta                                                                                                                                                                      |
| «Detalle (opcional)» | `documentos[n].detalle` | opcional, máximo 300                                                                                                                                                                                                                                        |

- **Acciones:** «Agregar otro documento» aparece hasta llegar a 10 filas; «Quitar documento» aparece solo cuando hay más de una. El botón final es «Enviar solicitud de matriculación». Durante el envío se deshabilita y cambia a «Enviando…» sin perder el foco.
- **Estados:**
  - Inicial/vacío: formulario editable, con una fila de documento.
  - Validación: resumen con foco «Revise los datos marcados y vuelva a intentarlo.» y errores junto a campo con `aria-invalid` + `aria-describedby`.
  - Enviando: skeleton inline o estado ocupado del botón; no se duplica la llamada.
  - Éxito: texto exacto de H-3.13 en `role="status"`, enlace «Volver a la portada» y acción secundaria «Enviar otra solicitud» que reinicia con una clave de idempotencia nueva.
  - 400 `SOLICITUD_INVALIDA`: si el problema trae `errores` por campo se ubican junto al campo; si no, resumen genérico.
  - 409 `IDEMPOTENCIA_CONFLICTO` o 428 `IDEMPOTENCIA_REQUERIDA`: se regenera/prepara la clave y se muestra «No pudimos registrar el envío. Intente de nuevo. Código para soporte: `<requestId>`».
  - 429 `DEMASIADAS_SOLICITUDES`: texto exacto de H-3.14.
  - Red/5xx: «No pudimos enviar la solicitud. Revise su conexión e intente de nuevo. Código para soporte: `<requestId>`» con «Reintentar» de 48px.
  - Sin permiso: no aplica en la superficie pública; un 403 inesperado se informa como error genérico sin revelar existencia de solicitudes.
- **Responsive y a11y:** mobile-first, una decisión por sección, cuerpo a 18px o más, controles de 48px, etiquetas visibles (no placeholders como etiqueta), foco de 3px, errores no solo por color y navegación completa con teclado al agregar/quitar filas.
- **Caché y privacidad:** HTML público pero respuestas de API `no-store`; no se persisten los datos del formulario en `localStorage`; si la persona abandona, se pierden. No se envían cookies ni token.

#### Listado interno de solicitudes de matriculación

- **Ruta y grupo:** `/panel/solicitudes-matriculacion`, grupo `(panel)`.
- **Propósito:** revisar las solicitudes recibidas sin exponer contacto en la lista.
- **Quién:** sesiones con `solicitud_matriculacion.leer` (la matriz prevista habilita a presidencia y secretaría).
- **Componentes:** filtro por estado, filas grandes o tabla según viewport, paginación por cursor, badge textual de estado, `Empty`, `Skeleton` y aviso de lectura registrada.
- **Datos:** `GET /v1/solicitudes-matriculacion?estado&limite&cursor`; orden `creadoEn` descendente. No hay buscador por nombre ni correo porque el backend no define `q`; no inventarlo.
- **Estados:**
  - Cargando: skeleton con forma de filtro, aviso y filas; no un spinner solo.
  - Vacío: «No hay solicitudes con este estado.»
  - Error: «No pudimos cargar las solicitudes. Revise su conexión e intente de nuevo. Código para soporte: `<requestId>`» con «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección. Código para soporte: `<requestId>`» y sin filas ni conteos en el HTML.
  - Éxito: cada fila muestra nombre completo, fecha de ingreso en zona `America/Argentina/Jujuy`, estado textual y cantidad de documentos declarados; contacto solo en detalle.
- **Acciones:** abrir detalle; filtrar por `Todas`, `Nuevas`, `Observadas`, `Aprobadas`, `Rechazadas`; «Cargar más» solo si hay cursor. Los valores de query siguen siendo los enums exactos del backend.
- **Caché:** privada, `no-store`; sin `"use cache"` ni datos personales en HTML cacheado compartido.

#### Detalle interno de solicitud de matriculación

- **Ruta y grupo:** `/panel/solicitudes-matriculacion/[solicitudId]`, grupo `(panel)`.
- **Propósito:** leer el contacto y los documentos declarados, y resolver la solicitud.
- **Quién:** lectura con `solicitud_matriculacion.leer`; resolución visible solo con `solicitud_matriculacion.resolver`.
- **Componentes:** breadcrumb de vuelta, definiciones de contacto, lista de documentos declarados, línea de tiempo breve de ingreso/resolución, formulario de resolución y `AlertDialog` para aprobar o rechazar.
- **Datos:** `GET /v1/solicitudes-matriculacion/{solicitudId}` y `POST /v1/solicitudes-matriculacion/{solicitudId}/resolver`. Todo texto libre se renderiza como texto plano, nunca HTML.
- **Contenido:** nombre completo, correo electrónico, teléfono, documentos declarados con tipo y detalle, fecha de ingreso, estado y, si existe, motivo de resolución y fecha. Si está `aprobada` y viene `profesionalId`, enlace «Ver legajo» a `/panel/legajos/[profesionalId]`.
- **Resolución:**
  - «Aprobar e iniciar el legajo» exige `matricula`; `motivo` queda opcional. Antes de enviar, un `AlertDialog` resume que se creará un legajo en estado pendiente.
  - «Observar y pedir correcciones» exige `motivo`; no abre confirmación destructiva porque la solicitud puede seguir resolviéndose.
  - «Rechazar la solicitud» exige `motivo` y confirmación porque es final.
  - Si la sesión solo tiene lectura, se ve la nota «Tiene acceso de lectura. La resolución corresponde a otro rol autorizado.» y no hay formulario.
- **Errores visibles:** validación junto al campo; 400 con resumen claro; `MATRICULA_DUPLICADA` como «Esa matrícula ya existe. Revise el número antes de aprobar.»; `SOLICITUD_YA_RESUELTA` con el texto de H-3.18; 403/404/5xx según el anexo de seguridad con código para soporte.
- **Responsive y a11y:** mobile una columna con acciones grandes al final; escritorio datos y resolución en dos columnas; la confirmación devuelve foco al botón de origen al cancelar.

#### Verificación y padrón (modificadas)

- **`/verificar`:** reemplaza la lista de tres pasos por los cuatro de RN-3.21. La advertencia actual «Por ahora no se puede consultar escribiendo el número de matrícula» queda desactualizada y se reemplaza por: «Si no tiene la credencial a mano, busque la matrícula en el padrón público.» con enlace a `/padron`.
- **`/verificar/[token]`:** debajo del resultado muestra el recordatorio compacto «Confirme que el nombre y la matrícula coincidan con quien atiende. Si tiene dudas, busque la matrícula en el padrón público.»
- **`/padron`:** bajo la introducción muestra el aviso compacto «Antes de atenderse, verifique la credencial: escanee el QR, compruebe la habilitación y confirme que nombre y matrícula coincidan con quien atiende.» con enlace «Verificar una credencial».
- **Pie público:** usa el resumen exacto de H-3.19. El resto del contacto institucional no cambia.

#### Perfil público, ficha y «Mi legajo» (modificadas por especialidades)

- **`/profesionales/[profesionalId]`:** el perfil muestra únicamente identidad pública, estado de habilitación, matrícula, foto si viene en contrato y formación pública. No hay sección ni mención de especialidades ni localidad.
- **Ficha interna `/panel/legajos/[profesionalId]` y `/profesional/mi-legajo`:** tampoco muestran ni editan especialidades. La ausencia no se comunica como vacío: simplemente no existe esa sección.
- **Alta/edición de legajo:** se retira el campo «Especialidades» del formulario. Si la edición usa un objeto `datos` de ida y vuelta, la implementación preserva las claves ocultas heredadas sin mostrarlas ni editarlas para no borrar datos inertes por accidente; nunca las copia a la vista.
- **Planilla dinámica:** el renderizador genérico filtra la clave `especialidades` aunque llegue dentro de `datos`, porque la decisión es de interfaz y no depende de que el backend ya la haya quitado.
- **Tablero del panel:** el gráfico de especialidades implementado en dev queda como deuda de la spec de etapa 1/panel. La decisión de esta etapa lo señala porque ya no representa una dimensión útil; su retiro o reemplazo se integra con la especificación del tablero, no con el perfil público.

### 16.5 Navegación, seguridad y privacidad agregadas

- Alta prevista en `src/config/navegacion.ts` cuando se implemente: `/panel/solicitudes-matriculacion` con etiqueta «Solicitudes de matriculación», descripción «Solicitudes de personas recién egresadas.» y permiso exacto `solicitud_matriculacion.leer`. La actualización de `mapa-del-sitio.md` y `matriz-rutas-roles.md` se integra en el mismo cambio de implementación.
- `/matricularme` no exige sesión y no entra en la política de rutas privadas. No lleva enlace de «ingresar» como requisito.
- Las rutas `/panel/solicitudes-matriculacion*` responden `Cache-Control: private, no-store`. El menú oculta el enlace sin permiso, pero la verificación fina se repite en el servidor de cada página.
- El formulario público minimiza datos: sin DNI ni identidad documental. No promete confirmación automática ni plazo. La finalidad visible es solo gestionar la matriculación.
- Los textos de contacto y documentos declarados se tratan como datos personales: solo salen en el panel autorizado, con lectura auditada por backend y aviso visible.
- Ningún texto de solicitud se renderiza como HTML. Los ejemplos de pruebas usan únicamente Ana Ejemplo, MP-0000, `persona@ejemplo.invalid` y `+540000000000`.

### 16.6 Estrategia de tests agregada

- **Vitest:** validación de teléfono E.164 con normalización de separadores; límites de nombre, correo, tipo y detalle; regla de regeneración de `Idempotency-Key`; máquina de transiciones visibles del formulario de resolución; adaptador de perfil que descarta `especialidades` y localidad aunque vengan en la respuesta.
- **Playwright con API simulada:** H-3.12 a H-3.21 con los archivos citados. El mock verifica el cuerpo exacto del POST público, la ausencia de cookies y la presencia de `Idempotency-Key`; también verifica que tesorería no ve el menú de solicitudes y que una respuesta 403 no filtra datos en el HTML.
- **axe:** portada con la nueva sección, `/matricularme` inicial/con errores/éxito, listado y detalle interno, `/verificar` y `/padron`.
- **Visual:** tres viewports de la sección de matriculación, el formulario con dos filas de documentos, el aviso de cuatro pasos y el detalle de resolución. El renglón de ley se fotografía solo con el marcador `[número de ley pendiente]`, nunca con un número inventado.

### 16.7 Dependencias, riesgos y preguntas abiertas agregadas

Dependencias: publicación del contrato del backend para solicitudes en `openapi/v1.yaml`; implementación del throttler `formulario` y de la escritura idempotente; alta de legajo de la etapa 1 para la aprobación; cierre de PA-3.13 para el número de ley y PA-3.17 para la lista definitiva de documentos y el circuito completo.

| Riesgo                                                    | Mitigación                                                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Spam o solicitudes falsas                                 | idempotencia, throttler del backend, validación estricta, respuesta uniforme y resolución humana |
| Expectativa de seguimiento automático                     | el éxito dice explícitamente que no hay consulta de estado en línea                              |
| Publicación de un número de ley no confirmado             | prohibido; marcador en maqueta y oración omitida en producción hasta PA-3.13                     |
| Confusión con una escuela                                 | texto exacto de ente regulador en portada y pie                                                  |
| Especialidades heredadas reaparecen por un spread de API  | selección campo por campo, filtro de planilla y tests de ausencia                                |
| Edición de legajo borra datos inertes al retirar el campo | preservar claves ocultas en el objeto de ida y vuelta sin mostrarlas                             |

Preguntas abiertas usadas por esta actualización:

- PA-3.13: número de ley de creación y fecha de creación del Colegio.
- PA-3.14: si la localidad del matriculado se muestra en padrón o perfiles.
- PA-3.17: documentos exactos, canal de entrega del respaldo, numeración de matrícula y retención/descarte de solicitudes.
- PA-3.15 y PA-3.16: se tratan en el anexo de quejas y sugerencias, no acá.

### 16.8 Tareas agregadas

| Tarea  | Qué incluye                                                                                                   | Terminado cuando                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| T-3.15 | Sección «Matriculación» en la portada y ruta `/matricularme`.                                                 | H-3.12 verde, visual mobile/desktop y axe sin violaciones.                |
| T-3.16 | Formulario público completo con validación, documentos repetibles, idempotencia y envío directo al endpoint.  | H-3.13, H-3.14 y H-3.15 verdes.                                           |
| T-3.17 | Listado interno `/panel/solicitudes-matriculacion` con guardia, filtro por estado y paginación.               | Primera parte de H-3.16 verde y sin contacto en filas.                    |
| T-3.18 | Detalle interno y resolución aprobada/observada/rechazada con confirmaciones y errores del contrato.          | H-3.17 y H-3.18 verdes.                                                   |
| T-3.19 | Texto de ente regulador en «El Colegio» y pie público.                                                        | H-3.19 verde y sin nuevas afirmaciones institucionales inventadas.        |
| T-3.20 | Aviso compartido de información pública con cuatro pasos en portada, verificación y padrón.                   | H-3.20 verde; maqueta con marcador y producción sin número hasta PA-3.13. |
| T-3.21 | Retiro de especialidades de perfil público, ficha, «Mi legajo», formulario y adaptadores; filtro de planilla. | H-3.21 y tests unitarios de ausencia verdes.                              |
| T-3.22 | Altas de navegación y actualización de mapa del sitio/matriz de rutas al implementar.                         | Documentos alineados y build verde.                                       |
| T-3.23 | Cobertura e2e/axe/visual completa de esta actualización.                                                      | Los tests citados pasan contra la API simulada del contrato.              |
