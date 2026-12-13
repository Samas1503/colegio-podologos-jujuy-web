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
