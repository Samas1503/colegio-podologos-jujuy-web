# Etapa 4 (anexo B) — Historia clínica configurable: renderizador, administración de plantillas e instancia Jujuy

Estado: spec, sin implementar. Fecha: 2026-12-08. Reorientada el 2026-12-09 por enmienda del responsable: deja de ser un formulario fijo de podología y pasa a ser una **historia clínica genérica y configurable**; la plantilla de la podóloga María C. Pardo queda como **referencia** y el Colegio de Podólogos de Jujuy es la **primera instancia configurada**, cargada como datos de configuración.

Complemento: [anexo C — código interno de afecciones](etapa-4-anexo-c-codigo-interno-afecciones.md), simbología propia del Colegio que no reemplaza el CIE-10 y solo ven los profesionales.

Etapa base: [etapa 4 — historia clínica](etapa-4-historia-clinica.md). Anexo A: [mapa corporal interactivo y afecciones codificadas](etapa-4-anexo-mapa-corporal-y-afecciones.md). Seguridad transversal: [etapa 0 — anexo de seguridad](etapa-0-anexo-seguridad.md). Fuentes: [transcripción fiel de la plantilla](../referencias/historia-clinica-podologica.md) y [análisis y diseño genérico](../referencias/historia-clinica-generica-analisis.md) (secciones a–e, citadas como «análisis §x»).

**Interfaz común (fuente de nombres).** Este anexo consume únicamente la interfaz común de la historia clínica genérica fijada en el plan de specs (sección «Interfaz común de la historia clínica genérica» del plan de `docs/specs-etapas` del backend), implementada por las specs del backend `etapa-4-historia-clinica.md` (núcleo) y `etapa-4-anexo-b-plantillas-configurables.md` (plantillas). El frontend **no inventa endpoints ni entidades**: la sección 10 los lista como referencia de consumo, no como propuesta.

Convenciones del anexo: `H-4B.n` historia de usuario, `RN-4B.n` regla visible, `T-4B.nn` tarea, `PA-4B.n` pregunta abierta. Ejemplos ficticios: paciente `Ana Ejemplo`, documento `00000000`, teléfono `+540000000000`, correo `persona@ejemplo.invalid`.

**Roles (decisión del 2026-12-09).** Los roles finales del sistema son: `presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`, `paciente`, `administrador_plataforma` y público.

## 1. Objetivo y alcance

Llevar la historia clínica a un flujo digital **genérico y configurable por institución** (análisis §c): un núcleo fijo común más plantillas versionadas que cada institución adapta. El frontend consume la definición de la versión de plantilla y **renderiza el formulario dinámicamente**; no hay ningún formulario clínico fijo en el código. La plantilla del Colegio de Jujuy —fiel a la referencia de María C. Pardo en secciones, campos, opciones y orden— se carga como datos de configuración (sección 7.7) y su layout de impresión reproduce la plantilla original.

**Fuera de alcance.** La implementación misma (esto es solo una spec); teleconsulta; facturación y cualquier monto, precio o porcentaje; la etapa 6 en cualquier forma; sugerencias o diagnóstico automático; interoperabilidad FHIR real (solo se documenta el mapeo, análisis §c.10); edición o borrado de registros cerrados (rige el append-only de la etapa 4).

## 2. Dentro y fuera de alcance

**Dentro.** Renderizador dinámico de formularios clínicos dentro de `/profesional/mis-pacientes/[historiaId]`; wizard por sección con guardado parcial en servidor y reanudación; tipo de campo `bilateral` lado a lado; tipo `zona_corporal` conectado al mapa 3D del anexo A; evoluciones ilimitadas por encuentro; consentimiento informado con firma; administración de plantillas para `administrador_institucion` (listar, crear versión, editar, previsualizar, publicar); exportación a impresión/PDF por layout de la versión; estados de carga, vacío, error y sin permiso.

**Fuera.** Lo listado en la sección 1 y además: copiar historias desde Geblix (P-9); compartir historias entre profesionales o entre instituciones (PA-4B.21); acceso del panel a contenido clínico; portal del paciente (el paciente no tiene cuenta en esta etapa); administración de plantillas base de plataforma por `administrador_plataforma` (pregunta abierta PA-4B.19, no se inventa la pantalla); analítica de uso sobre pantallas clínicas.

## 3. Roles

| Rol                         | Permisos de la interfaz común (alcance)                                                                                                      | Qué ve en la interfaz                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `profesional`               | `historia.leer` y `historia.escribir` (Propio), `consentimiento.registrar`, `consentimiento.revocar`, `historia.exportar` (Propio)           | Registra encuentros, respuestas, evoluciones y consentimientos **de sus pacientes** |
| `administrador_institucion` | `plantilla_hc.leer`, `plantilla_hc.administrar`, `plantilla_hc.publicar`, `catalogo_hc.ajustar`                                              | Administra plantillas y catálogos de su institución; **nunca** contenido clínico    |
| `presidencia`               | —                                                                                                                                            | No                                                                                  |
| `secretaria`                | —                                                                                                                                            | No                                                                                  |
| `tesoreria`                 | —                                                                                                                                            | No                                                                                  |
| `administrador_plataforma`  | `plantilla_hc.base` (plantillas base de plataforma, fuera de esta spec, PA-4B.19)                                                            | Fuera de esta spec                                                                  |
| `paciente`                  | Acceso a su propia historia **A definir** (Ley 26.529, titularidad): no se inventa pantalla; firma en la pantalla del profesional o en papel | Sin acceso por interfaz en esta etapa                                               |
| Público                     | —                                                                                                                                            | No                                                                                  |

Las guardias son **por permiso** según el [anexo de seguridad de la etapa 0](etapa-0-anexo-seguridad.md): el menú y las rutas se habilitan según los permisos de `/v1/auth/me` y el 403 del backend siempre gana. El profesional tratante es el único rol que registra contenido clínico. El panel institucional queda como en la spec de etapa 4 (`/panel/historia-clinica` informativa, sin datos clínicos): este anexo **no amplía permisos**. Quién más puede ver la historia es PA-4B.6; si administrar plantillas exige alguna habilitación extra es PA-4B.18. El control real es de API/RLS; la interfaz no es la barrera.

## 4. Historias de usuario

### H-4B.1 — abrir un encuentro de evaluación inicial

Trazabilidad: CA-4.1. Pantalla o pieza: `/profesional/mis-pacientes/[historiaId]`, sección «Encuentros».

- **Dado** un profesional ficticio con la historia de `Ana Ejemplo` abierta y la versión 1 de la plantilla del Colegio publicada
- **Cuando** activa `getByRole('button', { name: 'Iniciar evaluación inicial' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/encuentros` con `{ id: '<uuid>', tipo: 'evaluacion_inicial', estado: 'borrador', plantillaVersionId: '<uuid>' }` y 200 en `GET /v1/plantillas-hc/versiones/{versionId}/definicion` con la definición completa de secciones y campos de la versión.
- **Entonces** el renderizador abre el wizard en la primera sección de esa versión, con la lista de pasos visible y el paso actual anunciado con `aria-current="step"`.
- Test e2e: `e2e/etapa-4b/encuentro.spec.ts › «abre la evaluación inicial con la versión vigente»`.

### H-4B.2 — completar las secciones del wizard con el renderizador dinámico

Trazabilidad: CA-4.1. Pantalla o pieza: `RenderizadorHc` + `WizardEncuentro`.

- **Dado** un encuentro en borrador y la definición de la versión cargada
- **Cuando** el profesional completa campos de texto, casillas, radios, números con unidad, campos bilaterales y zonas, y avanza con `getByRole('button', { name: 'Siguiente paso' })`.
- **Y** la API simulada responde 200 en `PUT /v1/encuentros/{encuentroId}/respuestas` por cada paso guardado.
- **Entonces** cada control renderizado corresponde al tipo declarado en la definición (no hay controles fijos en el código), las validaciones del JSON Schema de la versión se muestran junto al campo y en un resumen de errores, y al final se muestra el resumen antes del cierre.
- Test e2e: `e2e/etapa-4b/renderizador.spec.ts › «renderiza cada tipo de campo y valida contra el esquema»`.

### H-4B.3 — guardado parcial y reanudación

Trazabilidad: CA-4.1. Pantalla o pieza: `WizardEncuentro`.

- **Dado** el profesional completó tres secciones y toca `getByRole('button', { name: 'Guardar y seguir después' })` y cierra la pestaña
- **Cuando** vuelve a abrir la historia al día siguiente.
- **Y** la API simulada responde 200 en `GET /v1/encuentros/{encuentroId}` con `estado: 'borrador'` y las respuestas parciales de `hc_respuestas`.
- **Entonces** la historia muestra «Evaluación en borrador, sección 4» y `getByRole('button', { name: 'Continuar' })` reabre el wizard donde quedó, con todos los valores cargados desde el servidor.
- Test e2e: `e2e/etapa-4b/borrador.spec.ts › «reanuda un borrador guardado en el servidor»`.

### H-4B.4 — campo bilateral lado a lado

Trazabilidad: CA-4.1. Pantalla o pieza: control `CampoBilateral`.

- **Dado** un campo de tipo `bilateral` en la definición (por ejemplo «Arco plantar») en un viewport de escritorio (≥ 768 px)
- **Cuando** el profesional recorre la sección.
- **Entonces** se ven dos columnas con encabezados «Pie izquierdo» a la izquierda y «Pie derecho» a la derecha —el orden de columnas de la plantilla de referencia—, cada lado es un `<fieldset>` con `<legend>` propio, y en mobile (360 px) las columnas se reemplazan por pestañas «Pie izquierdo» / «Pie derecho» con `getByRole('tab', { name: 'Pie derecho' })` y una acción explícita `getByRole('button', { name: 'Copiar del otro lado' })` que copia valores solo tras confirmar; ningún lado arranca con valores presupuestos.
- Test e2e: `e2e/etapa-4b/bilateral.spec.ts › «muestra ambos lados y copia solo con confirmación»`.

### H-4B.5 — campo zona corporal conectado al mapa 3D

Trazabilidad: CA-4A.1. Pantalla o pieza: control `CampoZonaCorporal` + `MapaCorporal3D` del anexo A.

- **Dado** un campo de tipo `zona_corporal` con lateralidad en la sección de exploración
- **Cuando** el profesional activa `getByRole('button', { name: 'Ubicar en el mapa' })`, elige la zona «Cabeza del metatarsiano 1» en el mapa 3D (o en la lista equivalente), elige un código CIE-10 del catálogo y confirma con `getByRole('button', { name: 'Registrar afección' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion` del anexo A).
- **Entonces** la respuesta del campo queda con el código de `catalogo_zonas` y la lateralidad elegidos, el hallazgo vinculado muestra zona y código, y ninguna afección se crea automáticamente por escribir texto: siempre hay elección de zona, de código y confirmación del profesional.
- Test e2e: `e2e/etapa-4b/zona.spec.ts › «registra una zona con lateralidad y la vincula al mapa»`.

### H-4B.6 — registros viejos se muestran con su versión

Trazabilidad: CA-4.1. Pantalla o pieza: detalle de historia.

- **Dado** un encuentro cerrado con la versión 1 de la plantilla y una versión 2 ya publicada con campos distintos
- **Cuando** el profesional abre el encuentro viejo.
- **Y** la API simulada responde 200 en `GET /v1/encuentros/{encuentroId}` con `plantillaVersionId` de la versión 1 y 200 en `GET /v1/plantillas-hc/versiones/{versionId}/definicion` de esa versión.
- **Entonces** el encuentro se renderiza con la definición de la versión 1 (etiquetas, opciones y orden de entonces), se muestra el aviso «Registrado con la versión 1 de la plantilla» y es de solo lectura.
- Test e2e: `e2e/etapa-4b/versiones.spec.ts › «un encuentro viejo se muestra con su versión»`.

### H-4B.7 — agregar evolución o seguimiento

Trazabilidad: CA-4.1. Pantalla o pieza: sección «Seguimiento» del detalle de historia.

- **Dado** una evaluación inicial cerrada y un encuentro de tipo `control` en borrador o cerrado
- **Cuando** el profesional activa `getByRole('button', { name: 'Agregar evolución' })`, completa los campos de la sección de evolución de la versión vigente y guarda con `getByRole('button', { name: 'Guardar evolución' })`.
- **Y** la API simulada responde 201 en `POST /v1/encuentros/{encuentroId}/evoluciones` (entradas de evolución append-only del núcleo; una corrección es una entrada nueva con `corrigeEntradaId`).
- **Entonces** la evolución aparece al inicio de la lista, la lista es **ilimitada** (los 14 bloques impresos de la plantilla de referencia son solo layout de impresión), y lo registrado no se edita ni se borra: una corrección es una evolución nueva vinculada, según el append-only de la etapa 4.
- Test e2e: `e2e/etapa-4b/seguimiento.spec.ts › «agrega una evolución sin tope de 14»`.

### H-4B.8 — consentimiento informado y autorización de fotografías

Trazabilidad: CA-4.1. Pantalla o pieza: `ConsentimientoHc`.

- **Dado** la plantilla de consentimiento del Colegio configurada con sus procedimientos y textos
- **Cuando** se completan paciente y —en caso de corresponder— tutor o responsable con DNI y vínculo; se marcan los procedimientos autorizados; la paciente marca «Autorizo» o «No autorizo» en `getByRole('radio', { name: 'Autorizo fotografías clínicas' })` como casilla separada; y firman paciente/responsable y profesional con `getByRole('button', { name: 'Firmar consentimiento' })`.
- **Y** la API simulada responde 201 en `POST /v1/pacientes/{pacienteId}/consentimientos` con fecha y hora del servidor.
- **Entonces** el consentimiento muestra los textos de la versión de plantilla de consentimiento antes de firmar, queda en estado «vigente» e **inalterable**, y la autorización de fotografías queda registrada por separado.
- Test e2e: `e2e/etapa-4b/consentimiento.spec.ts › «firma el consentimiento con autorización separada»`.

### H-4B.9 — exportar a impresión o PDF por layout de la versión

Trazabilidad: CA-4.1. Pantalla o pieza: vista de impresión del encuentro.

- **Dado** un encuentro cerrado con la versión del Colegio y una sesión con `historia.exportar`
- **Cuando** el profesional activa `getByRole('button', { name: 'Imprimir o guardar en PDF' })`.
- **Y** la API simulada responde 200 en `GET /v1/encuentros/{encuentroId}/exportacion?formato=html` (la variante `formato=pdf` descarga el PDF generado por el servidor).
- **Entonces** se abre la vista de impresión A4 según el layout de esa versión de plantilla —el layout del Colegio reproduce las secciones y el orden de la plantilla de referencia, con siete bloques de consulta por página de seguimiento y el crédito «Historia clínica podológica • María C. Pardo • Página N» solo donde la plantilla lo imprime—, y el documento contiene únicamente datos de ese paciente; el tratamiento de la página 6 y la marca de agua «Copia» dependen de PA-4B.9 y PA-4B.10.
- Test e2e: `e2e/etapa-4b/impresion.spec.ts › «imprime según el layout de la versión y sin datos ajenos»`.

### H-4B.10 — error de red sin perder datos

Trazabilidad: CA-4.1. Pantalla o pieza: `WizardEncuentro`.

- **Dado** el profesional escribió datos en una sección
- **Cuando** la API simulada responde error de red o 500 al guardar el paso.
- **Entonces** se muestra «No pudimos guardar este paso. Lo que escribió sigue en pantalla: revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`, los valores permanecen en memoria y nada se copia a `localStorage` ni `sessionStorage` (RN-4B.4); al reintentar, el paso se guarda sin reescribir.
- Test e2e: `e2e/etapa-4b/errores.spec.ts › «un error de red no pierde lo escrito»`.

### H-4B.11 — sin permiso o historia ajena

Trazabilidad: CA-4.3. Pantalla o pieza: todas las de contenido clínico.

- **Dado** un profesional que abre la historia de otro profesional, o un rol sin acceso que abre la URL directa.
- **Cuando** la API simulada responde 404 uniforme `NO_ENCONTRADO` o 403 `SIN_PERMISO` sin cuerpo con datos clínicos.
- **Entonces** se muestra «No tiene acceso a esta historia» sin renderizar ningún campo clínico ni abrir stream, con el título de pestaña genérico. La aserción accesible principal es `getByRole('heading', { name: 'No tiene acceso a esta historia' })`.
- Test e2e: `e2e/etapa-4b/privacidad.spec.ts › «no muestra contenido clínico de historia ajena»`.

### H-4B.12 — administrar plantillas: listar y crear versión

Trazabilidad: sin CA directa (administración). Pantalla o pieza: `/panel/plantillas-hc` (ruta propuesta; PA-4B.18).

- **Dado** una persona con rol `administrador_institucion` y sesión activa
- **Cuando** abre el listado y activa `getByRole('button', { name: 'Nueva versión' })` sobre la plantilla de historia clínica, eligiendo copiar desde la plantilla base de plataforma o desde la versión anterior.
- **Y** la API simulada responde 200 en `GET /v1/plantillas-hc` y 201 en `POST /v1/plantillas-hc/{plantillaId}/versiones` (borrador nuevo o copia de la base de plataforma) con la copia en estado `borrador`.
- **Entonces** la versión nueva aparece como borrador editable y las versiones publicadas se muestran con número, fecha y estado, sin acción de editarlas.
- Test e2e: `e2e/etapa-4b/admin-plantillas.spec.ts › «lista plantillas y crea una versión borrador»`.

### H-4B.13 — editar secciones y campos con reordenado por teclado

Trazabilidad: sin CA directa. Pantalla o pieza: editor de versión de plantilla.

- **Dado** una versión en borrador
- **Cuando** el administrador agrega una sección, edita un campo (etiqueta, tipo, opciones, obligatoriedad, validaciones, lateralidad, zona, `fhirPath`) y reordena campos usando `getByRole('button', { name: 'Mover campo arriba' })` con el foco en el campo.
- **Y** la API simulada responde 200 en `PUT /v1/plantillas-hc/versiones/{versionId}` (solo en estado `borrador`: secciones, campos y layout).
- **Entonces** el reordenado se puede hacer completo con teclado (botones de subir/bajar, no solo arrastrar), se anuncia el nuevo orden y la vista previa del formulario refleja el cambio.
- Test e2e: `e2e/etapa-4b/admin-editor.spec.ts › «edita y reordena campos solo con teclado»`.

### H-4B.14 — vista previa del formulario y del PDF antes de publicar

Trazabilidad: sin CA directa. Pantalla o pieza: editor de versión de plantilla.

- **Dado** una versión en borrador con secciones completas
- **Cuando** activa `getByRole('button', { name: 'Vista previa del formulario' })` y `getByRole('button', { name: 'Vista previa del PDF' })`.
- **Entonces** la vista previa del formulario usa el mismo renderizador dinámico del profesional —con datos ficticios y sin guardar nada— y la del PDF usa el layout de la versión; ambas llevan la marca «Vista previa» y no escriben ningún registro.
- Test e2e: `e2e/etapa-4b/admin-editor.spec.ts › «previsualiza formulario y PDF sin guardar»`.

### H-4B.15 — publicar una versión inmutable

Trazabilidad: sin CA directa. Pantalla o pieza: editor de versión de plantilla.

- **Dado** una versión en borrador revisada
- **Cuando** activa `getByRole('button', { name: 'Publicar versión' })` y confirma en el `AlertDialog` que advierte «Una vez publicada, la versión no se puede modificar».
- **Y** la API simulada responde 200 en `POST /v1/plantillas-hc/versiones/{versionId}/publicar`.
- **Entonces** la versión queda en estado `publicada`, desaparecen las acciones de edición, y los encuentros nuevos la usan; el historial de versiones muestra autor y fecha.
- Test e2e: `e2e/etapa-4b/admin-publicar.spec.ts › «publica y la versión queda inmutable»`.

### H-4B.16 — ajustar catálogos y obligatoriedad de la institución

Trazabilidad: sin CA directa. Pantalla o pieza: administración de catálogos.

- **Dado** el administrador en la configuración de catálogos
- **Cuando** oculta un ítem del catálogo compartido, renombra otro y agrega uno propio, o endurece la obligatoriedad de un campo opcional.
- **Y** la API simulada responde 200 en `PUT /v1/catalogos-hc/{catalogo}/ajustes` y 200 en `PUT /v1/plantillas-hc/{plantillaId}/obligatoriedad` (solo endurece, nunca relaja lo obligatorio del núcleo).
- **Entonces** los ítems usados en registros existentes no se pueden borrar —solo desactivar, con aviso—, el catálogo base de plataforma no se modifica y no se puede relajar la obligatoriedad de un campo obligatorio del núcleo.
- Test e2e: `e2e/etapa-4b/admin-catalogos.spec.ts › «ajusta catálogos sin borrar ítems usados»`.

## 5. Reglas de negocio visibles en la UI

- **RN-4B.1.** El encuentro tiene dos estados: `borrador` (editable por pasos) y `cerrado` (inmutable). El cierre es una acción explícita (`POST /v1/encuentros/{encuentroId}/cerrar`) que el backend valida: exige los obligatorios completos y la **firma profesional**; después de cerrado no hay edición posible. Las versiones de plantilla tienen estados `borrador` / `publicada` / `retirada`; publicar es irreversible y toda corrección posterior al cierre es una evolución nueva (append-only de la etapa 4).
- **RN-4B.2.** El guardado es por paso y no es optimista: el avance y la marca «Guardado» esperan el 200 de la API.
- **RN-4B.3.** La obligatoriedad visible sale de la definición de la versión más la política del tenant (`plantilla_hc_obligatoriedad_tenant`: la institución puede endurecer, no relajar lo obligatorio del núcleo, análisis §c.8). Mientras PA-4B.1 esté abierta, el guardado parcial no bloquea y el resumen final lista los campos vacíos antes del cierre.
- **RN-4B.3b.** El servidor es la verdad de la validación: ante un `400 RESPUESTAS_INVALIDAS` o un `422 RESPUESTAS_INCOMPLETAS`, cada error trae un **puntero JSON** (por ejemplo `/antecedentes/ant-heredofamiliares` o `/caracteristicas-pies/arco-plantar/izquierdo`) que la interfaz mapea al campo correspondiente del formulario —incluidos campos dentro de un `bilateral` o una `tabla_repetible`—, muestra el mensaje junto al campo y mueve el foco al primero. Un puntero que no corresponde a ningún campo visible se muestra en el resumen de errores general, nunca se descarta en silencio.
- **RN-4B.4.** Ningún dato clínico ni definición con respuestas va a `localStorage` ni `sessionStorage`: el borrador se guarda en el servidor (PA-4B.11). Lo escrito y aún no guardado vive solo en la memoria de la pantalla.
- **RN-4B.5.** Hereda todas las RN-4 de la etapa 4: sin caché compartida, `no-store`, sin prefetch, títulos genéricos, sin datos personales en URL, sin datos clínicos en logs ni analítica.
- **RN-4B.6.** «Copiar del otro lado» es explícita, pide confirmación y copia solo el campo o sección actual; nunca se presupone simetría.
- **RN-4B.7.** Ningún texto libre crea afecciones del mapa por sí solo: vincular exige zona elegida, código CIE-10 elegido por el profesional y confirmación (anexo A).
- **RN-4B.8.** El consentimiento firmado es inalterable; la revocación es una entrada nueva con fecha, hora y alcance (efecto clínico: PA-4B.5).
- **RN-4B.9.** La lista de evoluciones es ilimitada en pantalla; el número 14 de la plantilla de referencia es solo layout de impresión.
- **RN-4B.10.** Nunca se inventan valores clínicos por defecto: casillas y radios arrancan sin marcar.
- **RN-4B.11.** El frontend renderiza solo lo que la definición de la versión declara: un tipo de campo desconocido no se renderiza ni se inventa; se muestra aviso «Este campo no se puede mostrar» y se registra sin datos clínicos.
- **RN-4B.12.** Todo lo que se pueda eliminar (plantillas en borrador, ítems de catálogo propios, adjuntos autorizados) usa borrado lógico: la interfaz habla de «desactivar» o «retirar», nunca de «borrar» definitivamente, y avisa qué queda registrado.
- **RN-4B.13.** Toda acción de escritura envía `X-Request-Id` generado en el cliente para correlacionar con la auditoría del backend (acción, usuario, fecha con zona horaria, IP la registra el servidor).
- **RN-4B.14.** Los errores siguen la tabla del [anexo de seguridad de la etapa 0](etapa-0-anexo-seguridad.md): `401` redirige a `/ingresar?volver=<ruta>`; `403` «No tiene permiso para ver esto»; `404` uniforme para historias y encuentros ajenos sin confirmar existencia; `409` de conflicto de negocio con mensaje específico; en todos los casos visibles se muestra «Código para soporte: \<requestId\>» y nunca el cuerpo crudo ni datos clínicos.

## 6. Pantallas y rutas

### Encuentro clínico (wizard del renderizador)

- **Ruta y grupo:** sección dentro de `/profesional/mis-pacientes/[historiaId]`, grupo `(profesional)`.
- **Propósito:** registrar un encuentro (evaluación inicial, control o evolución) con la versión vigente de la plantilla.
- **Quién:** `profesional` propietario de la historia.
- **Componentes:** `RenderizadorHc` (catálogo tipo de campo → control, sección 7.1), `WizardEncuentro` con `ListaDePasos` accesible (`<ol>` con `aria-current="step"` y texto «paso N de M», no solo barra), `ResumenEncuentro`, `Alert`, `Skeleton`.
- **Datos:** definición por `GET /v1/plantillas-hc/versiones/{versionId}/definicion`; encuentro y respuestas por los endpoints de la sección 10; catálogos por `GET /v1/catalogos-hc/{catalogo}` con ajustes del tenant aplicados en servidor.
- **Estados:**
  - Cargando: skeleton con la forma de la lista de pasos y de los campos del paso actual; no un spinner solo.
  - Vacío: «Todavía no hay encuentros en esta historia. Puede iniciar la evaluación inicial cuando lo necesite.»
  - Error: «No pudimos guardar este paso. Lo que escribió sigue en pantalla: revise su conexión e intente de nuevo.» con «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Guardado: «Paso guardado» visible y anunciado por `aria-live`, solo tras el 200.
  - Éxito: resumen final con todas las secciones, campos vacíos listados y `getByRole('button', { name: 'Cerrar encuentro' })`.
- **Acciones y feedback:** «Siguiente paso», «Paso anterior», «Guardar y seguir después», saltos a pasos ya visitados.
- **Responsive:** una columna en mobile; campos bilaterales en dos columnas desde md; ancho acotado en lg.
- **Caché:** nunca caché; `no-store`.

### Seguimiento (evoluciones)

- **Ruta y grupo:** sección «Seguimiento» del mismo detalle de historia.
- **Propósito:** lista cronológica inversa e ilimitada de evoluciones (`POST /v1/encuentros/{encuentroId}/evoluciones`): cada consulta de seguimiento es un encuentro de tipo `control` con la versión vigente, y dentro de cada encuentro las evoluciones son entradas append-only del núcleo.
- **Quién:** `profesional` propietario.
- **Estados:** mismos cinco; vacío: «Todavía no hay evoluciones. Agregue la primera después de la próxima consulta.»
- **Acciones y feedback:** «Agregar evolución»; corrección como evolución nueva vinculada, nunca edición.
- **Caché:** sin caché.

### Vista de impresión

- **Ruta y grupo:** `/profesional/mis-pacientes/[historiaId]/encuentros/[encuentroId]/imprimir` (propuesta), grupo `(profesional)`.
- **Propósito:** render A4 según el `layout` de la versión de plantilla con la que se registró el encuentro.
- **Quién:** `profesional` propietario; la impresión es una lectura auditada.
- **Datos:** exportación del encuentro cerrado por `GET /v1/encuentros/{encuentroId}/exportacion?formato=html` (o `formato=pdf` para descarga), compuesta en el servidor según el layout de la versión; el frontend solo la presenta e imprime.
- **Estados:** cargando, error con reintento, sin permiso; en la vista impresa no aparecen controles de interfaz.
- **Caché:** `no-store`.

### Administración de plantillas

- **Ruta y grupo:** `/panel/plantillas-hc` y `/panel/plantillas-hc/[plantillaId]/versiones/[versionId]` (rutas propuestas; PA-4B.18 decide el grupo final), grupo `(panel)`.
- **Propósito:** listar plantillas y versiones, crear y editar versiones borrador, ajustar catálogos y obligatoriedad, previsualizar y publicar.
- **Quién:** `administrador_institucion`. Ninguna de estas pantallas muestra contenido clínico de pacientes: solo definiciones.
- **Componentes:** tabla de plantillas y versiones, editor de secciones y campos con reordenado por botones de teclado, editor de opciones de catálogo, `VistaPreviaFormulario` (mismo `RenderizadorHc` con datos ficticios), `VistaPreviaPdf`, `AlertDialog` de publicación.
- **Estados:** los cinco habituales; vacío: «Todavía no hay plantillas. Cree la primera copiando una plantilla base de la plataforma.»
- **Caché:** las definiciones en borrador sin caché; las publicadas pueden cachearse porque son inmutables, siempre sin respuestas clínicas.

## 7. Flujos y formularios

### 7.1 Renderizador dinámico: catálogo de tipos de campo → control accesible

| Tipo de campo (definición) | Control del renderizador                                                                                                                                                                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `texto_corto`              | `Input` con etiqueta visible y nombre accesible de la etiqueta configurada                                                                                                                                                                                      |
| `texto_largo`              | `Textarea` con contador de largo cuando la validación lo define                                                                                                                                                                                                 |
| `numero`                   | `Input` numérico con unidad visible («kg», «cm»), rango validado con mensaje de texto                                                                                                                                                                           |
| `fecha`                    | `Input` de fecha, no futura cuando la validación lo exige                                                                                                                                                                                                       |
| `fecha_hora`               | Fecha y hora; la hora de registro la pone el servidor                                                                                                                                                                                                           |
| `booleano`                 | Casilla o radio sí/no según la definición, sin valor presupuestado                                                                                                                                                                                              |
| `opcion_unica`             | Grupo de radios con las opciones del catálogo (con ajustes del tenant aplicados), sin marca inicial                                                                                                                                                             |
| `opcion_multiple`          | Casillas del catálogo; si la definición marca una opción excluyente (p. ej. «Niega antecedentes relevantes»), marcarla desmarca las demás con aviso visible                                                                                                     |
| `escala`                   | Número entero 0–10 (o el rango declarado) con unidad «de 10» visible y validación de rango                                                                                                                                                                      |
| `bilateral`                | Envuelve otro tipo y lo duplica por lado: dos columnas «Pie izquierdo» / «Pie derecho» desde md con `<fieldset>`/`<legend>` por lado; pestañas o acordeón en mobile con «Copiar del otro lado» explícito y confirmado; orden de la plantilla: izquierdo primero |
| `zona_corporal`            | Selector de zona de `catalogo_zonas` con lateralidad, conectado al `MapaCorporal3D` del anexo A y a su lista equivalente accesible; guarda `catalogo_zonas.codigo` y lado; la vinculación de afección exige código CIE-10 y confirmación                        |
| `tabla_repetible`          | Tabla editable de filas ilimitadas con las columnas declaradas, «Agregar fila» y «Quitar fila» solo en filas no guardadas; cada columna es otro tipo de campo                                                                                                   |
| `firma`                    | `CapturaFirma` con canvas accesible y alternativas no gráficas (7.4)                                                                                                                                                                                            |
| `adjunto`                  | Carga de archivo sujeta a autorización de fotografías; sin autorización vigente se muestra aviso y no se habilita                                                                                                                                               |
| `cie10`                    | `SelectorCodigo` del anexo A (catálogo versionado, no asignables deshabilitados)                                                                                                                                                                                |

Validación: el cliente deriva las validaciones del **JSON Schema de la versión** (tipos, rangos, obligatoriedad, formatos) para mostrar errores inmediatos, pero **el servidor es la verdad**: un `400 RESPUESTAS_INVALIDAS` prevalece y cada error con puntero JSON se mapea al campo correspondiente (RN-4B.3b). La definición de cada campo puede incluir `fhirPath` orientativo (análisis §c.10), que el frontend no usa para renderizar. Los campos con **condición de visibilidad** (visibilidad condicional por respuesta de otro campo) se evalúan en el cliente según la expresión de la sección o el campo; un campo oculto no se valida ni se envía.

El valor de un campo `bilateral` tiene la forma `{ izquierdo, derecho, noAplica? }`; `noAplica` solo existe si la definición lo habilita y se muestra como casilla «No aplica» por lado o para el campo completo según la configuración.

### 7.2 Wizard por sección, guardado y reanudación

- El orden de pasos es el orden de secciones de la versión, no algo fijo del código.
- Lista de pasos como `<ol>` visible con nombre de cada sección, estado («completo», «actual», «pendiente») en texto y `aria-current="step"` en el actual.
- «Siguiente paso» valida y guarda el paso con `PUT /v1/encuentros/{encuentroId}/respuestas`; «Guardar y seguir después» guarda el borrador en el servidor y vuelve al detalle; la reanudación carga las respuestas parciales desde el servidor.
- El resumen final lista cada sección con sus valores y los campos vacíos, exige la **firma profesional** (campo `firma` de la versión) y cierra con `getByRole('button', { name: 'Cerrar encuentro' })` (`POST /v1/encuentros/{encuentroId}/cerrar`); ante un `400` del cierre, los punteros JSON se mapean a los pasos y campos correspondientes.
- Los registros cerrados se muestran con la definición de la versión con la que se crearon (H-4B.6).

### 7.3 Vinculación con el mapa 3D del anexo A

Correspondencia entre las zonas de exploración de la plantilla de referencia y los códigos de `catalogo_zonas` con lateralidad `izquierda` o `derecha` (la correspondencia exacta se confirma con la podóloga, PA-4B.7):

| Zona de la plantilla de referencia | Códigos de `catalogo_zonas` (por lado)                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| Cara plantar                       | `PIE-CABEZA-MT-1` … `PIE-CABEZA-MT-5`, `PIE-ARCO`, `PIE-TALON` (vista plantar)            |
| Cara dorsal                        | `PIE-ANTEPIE-DORSAL`, `PIE-MEDIOPIE-DORSAL`, `PIE-RETROPIE-DORSAL` («Retropié y tobillo») |
| Talón y bordes                     | `PIE-TALON`, `PIE-BORDE-MEDIAL`, `PIE-BORDE-LATERAL`                                      |
| Dedos y espacios interdigitales    | `PIE-DEDO-1` … `PIE-DEDO-5`, `PIE-ESPACIO-1` … `PIE-ESPACIO-4`                            |
| Uñas                               | `PIE-UNA-1` … `PIE-UNA-5`                                                                 |
| Otras observaciones                | sin equivalente: zona libre; si es tobillo, ver PA-4A.12                                  |

Flujo: un campo `zona_corporal` o una fila de tabla repetible ofrece «Ubicar en el mapa», que abre el `MapaCorporal3D` filtrado al lado y a las zonas configuradas del campo; el profesional elige la zona, elige el código CIE-10 y confirma «Registrar afección». Solo entonces se crea la afección con `createAfeccion`. **Nunca** se crean afecciones automáticamente por el texto escrito.

### 7.4 Consentimiento informado y firma

Las plantillas de consentimiento son por institución y por procedimiento, versionadas (análisis §c.6). La del Colegio reproduce los textos de la referencia:

- Información recibida: «Declaro que recibí información clara, comprensible y suficiente sobre el procedimiento podológico propuesto, su finalidad, la forma en que se realizará, los cuidados necesarios y el tiempo aproximado de atención. Se me informaron los beneficios esperados, las alternativas posibles y las molestias o riesgos que pueden presentarse, como sensibilidad o dolor, enrojecimiento, inflamación, sangrado y riesgo de infección. Comprendo que los resultados varían según cada persona y que pueden requerirse varias sesiones o una derivación médica. Tuve la posibilidad de realizar preguntas y recibí respuestas comprensibles. Informé mis antecedentes de salud, alergias, medicación y tratamientos actuales. Comprendo que puedo retirar mi consentimiento antes o durante el procedimiento.»
- Autorización de fotografías: «Autorizo / No autorizo la toma de fotografías de los pies para incorporarlas a la historia clínica y realizar el seguimiento. Esta autorización no incluye su publicación o difusión.» — casilla separada, con ambas opciones explícitas.
- Aceptación: «Luego de comprender la información brindada, acepto voluntariamente la realización del procedimiento señalado. En caso de firmar como tutor o responsable legal, declaro contar con facultades para autorizar la atención.»

Firma:

- Captura en pantalla con `canvas` accesible (control con nombre «Área de firma» e instrucciones) y alternativas no gráficas: «Firmar con aclaración y confirmación explícita» o firma en papel escaneada como adjunto. Ninguna vía define validez legal: PA-4B.2.
- Firman el paciente **o** el tutor/responsable (con nombre, DNI y vínculo) y el profesional, cuyos nombre y matrícula salen de su perfil —nunca impresos fijos en la plantilla (análisis §b.9)—. Fecha y hora las pone el servidor.
- Inalterable tras firmar; la revocación (`POST /v1/consentimientos/{consentimientoId}/revocar`, permiso `consentimiento.revocar`) es una entrada nueva con alcance («consentimiento», «fotografías» o ambos), fecha y hora del servidor, y nunca borra ni tacha el consentimiento original.
- Marco normativo citado sin inventar validez legal: Ley 26.529 y Ley 25.326.

### 7.5 Administración de plantillas y catálogos

- Listar plantillas de la institución y plantillas base de plataforma copiables.
- Crear versión: copia completa desde una base de plataforma o desde la versión anterior; nace en `borrador`.
- Editar borrador: agregar, quitar y reordenar secciones; agregar, editar y reordenar campos con botones «Mover arriba» / «Mover abajo» operables por teclado (además de arrastrar como opción); editar etiqueta, tipo, opciones, obligatoriedad, validaciones, lateralidad, zona y `fhirPath`.
- Catálogos: ocultar, renombrar, reordenar y agregar ítems por institución; los usados en registros solo se desactivan (análisis §c.3).
- Obligatoriedad por tenant: endurecer permitido, relajar lo del núcleo no (análisis §c.8).
- Consentimientos: editar textos y procedimientos por versión de plantilla de consentimiento.
- Vista previa del formulario (mismo renderizador, datos ficticios, sin guardar) y del PDF (layout de la versión), ambas marcadas «Vista previa».
- Publicar: `AlertDialog` de irreversibilidad; la versión publicada queda inmutable y aparece en el historial con autor y fecha.
- Qué cambios exigen versión nueva y cuáles se permiten en una publicada: no lo decide el frontend; PA-4B.20.

### 7.6 Exportación a impresión/PDF por layout de versión

- Hoja A4 vertical con `@page` y saltos por sección según el `layout` de la versión. El layout del Colegio reproduce la plantilla de referencia: página 1 (evaluación inicial, antecedentes, características de los pies), página 2 (exploración), página 3 (tratamiento inicial y constancia), páginas de seguimiento con siete bloques por página, y página de consentimiento como la página 7.
- Las casillas se imprimen marcadas o vacías; los campos bilaterales se imprimen en dos columnas «Pie izquierdo» / «Pie derecho».
- La página 6 en blanco de la referencia: pendiente según PA-4B.9 (por defecto no se imprime página vacía).
- Crédito «Historia clínica podológica • María C. Pardo • Página N» solo donde la plantilla lo imprime, y solo en el layout del Colegio: es configuración del layout, no algo fijo para otras instituciones.
- Un solo paciente por documento; marca de agua «Copia» pendiente de PA-4B.10.

### 7.7 Instancia Jujuy como datos de configuración

La plantilla inicial del Colegio se carga como seed/configuración (no como código). Extracto en YAML de la definición de la versión 1, con tres secciones completas —incluida una bilateral y una de zona corporal— y las opciones exactas de la plantilla de referencia:

```yaml
codigo: hc-podologia-jujuy
nombre: Historia clínica podológica — Colegio de Podólogos de Jujuy
version: 1
estado: publicada
secciones:
  - codigo: antecedentes
    titulo: Antecedentes
    orden: 2
    campos:
      - codigo: ant-heredofamiliares
        etiqueta: Antecedentes heredofamiliares
        tipo: opcion_multiple
        catalogo: condiciones-antecedentes
        ambito: familiar
        opciones:
          - diabetes-mellitus
          - hipertension-arterial
          - cardiopatias
          - alteraciones-circulatorias
          - enfermedad-renal
          - enfermedad-tiroidea
          - cancer
          - enfermedades-dermatologicas
          - hallux-valgus
          - ulceras-o-amputaciones
          - otros
          - niega-antecedentes-relevantes # excluyente
        obligatorio: false # a confirmar con María, PA-4B.1
      - codigo: ant-familiar-observaciones
        etiqueta: Familiar y observaciones
        tipo: texto_largo
      - codigo: ant-personales
        etiqueta: Antecedentes personales patológicos
        tipo: opcion_multiple
        catalogo: condiciones-antecedentes
        ambito: personal
      - codigo: medicacion-habitual
        etiqueta: Medicación habitual
        tipo: texto_largo
      - codigo: alergias-conocidas
        etiqueta: Alergias conocidas
        tipo: texto_largo
      - codigo: ant-heridas-ulceras-amputaciones
        etiqueta: Antecedentes de heridas, úlceras o amputaciones
        tipo: texto_largo
  - codigo: caracteristicas-pies
    titulo: Características generales de los pies
    orden: 3
    campos:
      - codigo: tipo-longitud-digital
        etiqueta: Tipo según longitud digital
        tipo: bilateral
        campoInterno:
          tipo: opcion_unica
          opciones: [egipcio, romano, griego]
      - codigo: arco-plantar
        etiqueta: Arco plantar
        tipo: bilateral
        campoInterno:
          tipo: opcion_unica
          opciones: [normal, plano, cavo]
      - codigo: retropie
        etiqueta: Retropié
        tipo: bilateral
        campoInterno:
          tipo: opcion_unica
          opciones: [neutro, valgo, varo]
      - codigo: alteraciones-digitales
        etiqueta: Alteraciones digitales
        tipo: bilateral
        campoInterno:
          tipo: texto_corto
  - codigo: exploracion-podologica
    titulo: Exploración podológica
    orden: 4
    campos:
      - codigo: zona-cara-plantar
        etiqueta: Cara plantar
        tipo: bilateral
        campoInterno:
          tipo: zona_corporal
          zonas:
            [
              PIE-CABEZA-MT-1,
              PIE-CABEZA-MT-2,
              PIE-CABEZA-MT-3,
              PIE-CABEZA-MT-4,
              PIE-CABEZA-MT-5,
              PIE-ARCO,
              PIE-TALON,
            ]
          conTexto: true # describe lesión, localización, tamaño, aspecto, dolor y signos
      - codigo: zona-cara-dorsal
        etiqueta: Cara dorsal
        tipo: bilateral
        campoInterno:
          tipo: zona_corporal
          zonas: [PIE-ANTEPIE-DORSAL, PIE-MEDIOPIE-DORSAL, PIE-RETROPIE-DORSAL]
          conTexto: true
      - codigo: zona-talon-y-bordes
        etiqueta: Talón y bordes
        tipo: bilateral
        campoInterno:
          tipo: zona_corporal
          zonas: [PIE-TALON, PIE-BORDE-MEDIAL, PIE-BORDE-LATERAL]
          conTexto: true
      # … dedos y espacios interdigitales, uñas, otras observaciones (misma forma)
```

Las demás secciones de la instancia Jujuy (evaluación inicial, exploración vascular y neurológica, evaluación ungueal, lesiones, tratamiento inicial, seguimiento y consentimiento) se definen con el mismo formato y cubren la totalidad de la tabla de trazabilidad de la sección 14.

## 8. Experiencia de uso

La pantalla clínica es calma y rápida de leer durante la atención: texto claro, acciones grandes, una sección a la vez. El tipo `bilateral` respeta el orden de columnas de la referencia —«Pie izquierdo» primero, «Pie derecho» después— y en mobile mantiene ese orden en las pestañas. El wizard está pensado para usar durante la consulta en tablet o celular: controles de 48 px o más, textos de 18 px o más según la etapa 0. La administración de plantillas es una experiencia separada, de escritorio primero pero usable en tablet, con la vista previa siempre a mano antes de publicar.

## 9. Seguridad y privacidad

Aplican la Ley 26.529 (derechos del paciente, confidencialidad e integridad de la historia clínica) y la Ley 25.326 (datos sensibles de salud), como en la etapa 4, más lo específico de este anexo:

- las definiciones de plantilla no son datos clínicos, pero las respuestas, firmas, adjuntos y consentimientos sí lo son y reciben la misma protección que el resto de la historia;
- el trazo de firma se envía una sola vez al servidor y se descarta de memoria; no queda en el navegador;
- sin analítica ni herramientas de error con datos clínicos en estas pantallas;
- la vista de impresión es privada, `no-store`, y contiene un solo paciente;
- la auditoría la registra el backend (acción, usuario, fecha con zona horaria, IP); el frontend envía `X-Request-Id` en cada escritura y nunca muestra la auditoría a roles sin acceso;
- el borrado lógico (`eliminado_en`) se refleja en la interfaz como «desactivado» o «retirado», sin «borrar» definitivo;
- la administración de plantillas está separada del contenido clínico: configurar una plantilla nunca muestra respuestas de pacientes.

Requisitos no funcionales asociados:

- **Accesibilidad WCAG 2.2 AA** en el renderizador y en la administración: foco visible de 3 px, objetivos de al menos 24 × 24 px, errores con texto y no solo color, resumen de errores con foco, `aria-current="step"`, nombres accesibles por lado y por fila en campos bilaterales y tablas, reordenado por teclado en el editor, alternativa no gráfica de firma.
- **Responsive** en mobile (360 px), tablet (821 px) y escritorio (1440 px), mobile-first en lo clínico; sin desplazamiento horizontal.
- **Estados** de carga, vacío, error, sin permiso y guardado en cada pantalla (sección 6).
- **Autoguardado y borrador:** no hay autoguardado local; el borrador se guarda en el servidor por paso (RN-4B.4, pendiente PA-4B.11).
- **Rendimiento:** el renderizador no carga el mapa 3D hasta abrir un campo `zona_corporal`; las definiciones publicadas, inmutables, pueden cachearse sin respuestas.
- **SEO no aplica:** zonas privadas, `noindex`, sin sitemap.

## 10. Contrato: endpoints que consume el frontend (interfaz común)

Los nombres son los de la **interfaz común** fijada en el plan de specs; el detalle de DTOs y códigos de error lo publican las specs del backend (núcleo y anexo B). Todos bajo `/v1`, errores `problem+json` con `requestId`; toda escritura con `X-Request-Id`. Además se reusan `listHistorias`, `getHistoria` y `createEntrada` de la etapa 4 y `createAfeccion`, `listCatalogoZonas` y `listCatalogoCodigos` del anexo A.

### Atención (grupo `(profesional)`)

| Uso en la interfaz                                                                  | Endpoint                                                         |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Crear encuentro (evaluación inicial, control, urgencia)                             | `POST /v1/historias-clinicas/{historiaId}/encuentros`            |
| Leer encuentro con respuestas                                                       | `GET /v1/encuentros/{encuentroId}`                               |
| Guardado parcial de respuestas (borrador)                                           | `PUT /v1/encuentros/{encuentroId}/respuestas`                    |
| Cerrar el encuentro (valida obligatorios y firma profesional; después es inmutable) | `POST /v1/encuentros/{encuentroId}/cerrar`                       |
| Agregar evolución (append-only, corrección por `corrigeEntradaId`)                  | `POST /v1/encuentros/{encuentroId}/evoluciones`                  |
| Exportación para impresión o PDF                                                    | `GET /v1/encuentros/{encuentroId}/exportacion?formato=pdf\|html` |
| Definición de la versión para el renderizador                                       | `GET /v1/plantillas-hc/versiones/{versionId}/definicion`         |
| Versión vigente por especialidad                                                    | `GET /v1/plantillas-hc/vigente?especialidad=`                    |
| Catálogos con ajustes del tenant aplicados                                          | `GET /v1/catalogos-hc/{catalogo}`                                |
| Registrar consentimiento firmado                                                    | `POST /v1/pacientes/{pacienteId}/consentimientos`                |
| Revocar consentimiento (entrada nueva con alcance)                                  | `POST /v1/consentimientos/{consentimientoId}/revocar`            |

Errores específicos que la interfaz sabe mostrar: `400 RESPUESTAS_INVALIDAS` (al guardar) y `422 RESPUESTAS_INCOMPLETAS` (al cerrar, faltan obligatorios) con **punteros JSON** por campo (RN-4B.3b), `409` de conflicto de negocio (RN-4B.14), `404` uniforme en historias y encuentros ajenos.

### Administración de plantillas (grupo `(panel)`)

| Uso en la interfaz                                     | Endpoint                                                 |
| ------------------------------------------------------ | -------------------------------------------------------- |
| Listar plantillas de la institución y bases copiables  | `GET /v1/plantillas-hc`                                  |
| Crear versión borrador o copia de la base              | `POST /v1/plantillas-hc/{plantillaId}/versiones`         |
| Editar versión en borrador (secciones, campos, layout) | `PUT /v1/plantillas-hc/versiones/{versionId}`            |
| Publicar versión (inmutable)                           | `POST /v1/plantillas-hc/versiones/{versionId}/publicar`  |
| Vista previa de la definición                          | `GET /v1/plantillas-hc/versiones/{versionId}/definicion` |
| Ajustes de catálogo de la institución                  | `PUT /v1/catalogos-hc/{catalogo}/ajustes`                |
| Plantillas de consentimiento y sus versiones           | `GET/POST /v1/consentimiento-plantillas` (y versiones)   |

### Entidades que la interfaz nombra (lado lectura)

- `plantillas_hc` (`tenant_id` nulo = base de plataforma) y `plantilla_hc_versiones` (`estado` `borrador`/`publicada`/`retirada`, inmutable al publicar, con `json_schema` generado y layout de impresión).
- `plantilla_hc_secciones` (orden, condición de visibilidad) y `plantilla_hc_campos` (`codigo` estable, `tipo`, opciones o catálogo, `obligatorio`, validaciones, `lateralidad`, `zona_codigo`, `fhir_path`).
- `encuentros` (`tipo` `evaluacion_inicial`/`control`/`urgencia`, `estado` `borrador`/`cerrado`, `plantilla_version_id`, `cerrado_en`) y `hc_respuestas` (JSONB validado contra el JSON Schema de la versión).
- Evoluciones del núcleo: entradas append-only con `encuentro_id` y corrección por `corrige_entrada_id`.
- `consentimientos` firmados (versión de plantilla de consentimiento, procedimientos, `autoriza_fotos`, responsable, `estado` `vigente`/`revocado`) y `firmas` (firmante `paciente`/`responsable`/`profesional`, trazo o imagen, fecha del servidor).
- `catalogos_hc` e `catalogo_hc_items` con `catalogo_ajustes_tenant` aplicados en servidor (ocultar, renombrar, reordenar, agregar; nunca borrar un ítem usado).

## 11. Tests

**Vitest (unitarios, por tipo de campo y del validador):**

- un render por cada tipo de campo de la interfaz común (`texto_corto`, `texto_largo`, `numero`, `fecha`, `fecha_hora`, `booleano`, `opcion_unica`, `opcion_multiple`, `escala`, `bilateral`, `zona_corporal`, `tabla_repetible`, `firma`, `adjunto`, `cie10`), con nombre accesible y sin valores presupuestados;
- validador derivado del JSON Schema: rangos, obligatoriedad por versión y por tenant, formatos de fecha, exclusividad de opciones («Niega…»);
- mapeo de `400 RESPUESTAS_INVALIDAS`: puntero JSON → campo, incluso dentro de `bilateral` (lado) y `tabla_repetible` (fila y columna), y puntero desconocido → resumen general;
- visibilidad condicional: el campo oculto no se valida ni se envía;
- copia entre lados solo con confirmación y comportamiento ante tipo desconocido (RN-4B.11).

**Playwright con API simulada** (una spec por historia de la sección 4):

- wizard completo de punta a punta: abrir encuentro, guardar pasos, reanudar borrador y cerrar con firma profesional;
- bilateral lado a lado en escritorio y apilado/pestañas en mobile, con «Copiar del otro lado»;
- zona corporal en el mapa 3D con lateralidad y código CIE-10 confirmado;
- guardado parcial y reanudación sin pérdida ante error de red;
- publicar plantilla con `AlertDialog` e inmutabilidad posterior, edición de borrador solo con teclado, ajustes de catálogo;
- consentimiento con autorización de fotografías separada, firma accesible y revocación;
- impresión/exportación por layout de la versión, con un solo paciente por documento.

**Transversales:** axe en el wizard, seguimiento, consentimiento, vista de impresión y administración; visual en 360 px, 821 px y 1440 px del control bilateral, tablas repetibles y editor de campos; verificación explícita de que HTML, URLs y errores no contienen datos clínicos ficticios; test de impresión de `@page` A4, orden de secciones del layout y crédito de la plantilla del Colegio solo en su layout.

## 12. Dependencias

Depende de la etapa 0 (sistema de diseño y anexo de seguridad: sesión, guardias por permiso, `X-Request-Id`), de la etapa 4 (historia, append-only, privacidad), del anexo A (mapa 3D, catálogo de zonas, `createAfeccion`) y de la interfaz común de la historia clínica genérica implementada por el backend según la sección 10. La instancia Jujuy depende de la plantilla de referencia transcrita y del análisis §d; cualquier cambio clínico de contenido lo decide María, no la interfaz.

## 13. Riesgos y mitigaciones

| Riesgo                                                         | Mitigación                                                                                                                 |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| La spec del backend cambia nombres de la interfaz común        | Una sola fuente de nombres (la interfaz común); los mocks se alinean a ella y cualquier cambio se propaga en un solo punto |
| Obligatoriedad de campos inventada                             | Definida por versión y tenant; mientras PA-4B.1 esté abierta, el borrador no bloquea                                       |
| Pérdida de datos clínicos por error de red                     | Guardado por paso en servidor, valores en memoria, reintento sin reescribir                                                |
| Firma en pantalla sin validez legal definida                   | No afirmar validez; PA-4B.2; alternativa de papel escaneado                                                                |
| Versión publicada con errores clínicos                         | Vista previa obligatoria de formulario y PDF antes de publicar; publicar es irreversible y queda en el `AlertDialog`       |
| Tipo de campo nuevo del backend sin control en el renderizador | RN-4B.11: aviso «no se puede mostrar» en lugar de inventar                                                                 |
| Sobreexposición en la vista de impresión                       | Un solo paciente por documento, `no-store`, acceso auditado                                                                |

## 14. Tabla de trazabilidad de la plantilla y preguntas abiertas

Cada campo de la plantilla de referencia (página, sección, campo/opción) → bloque del núcleo o **código de campo** de la plantilla de Jujuy (según el análisis §d) → control del renderizador. «Sin equivalente todavía» donde corresponda.

| Página | Sección                  | Campo u opción de la plantilla                                                                                                                       | Bloque del núcleo o código de campo (Jujuy)                                                                    | Control del renderizador                            |
| ------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 1      | Encabezado               | Fecha                                                                                                                                                | núcleo `Encuentro.fecha`                                                                                       | `fecha`                                             |
| 1      | Encabezado               | N.º de historia                                                                                                                                      | núcleo `Historia.numeroHistoria` (PA-4B.12)                                                                    | `texto_corto` generado, solo lectura                |
| 1      | Encabezado               | Apellido y nombre                                                                                                                                    | núcleo `Paciente.nombreCompleto`                                                                               | `texto_corto` (del alta)                            |
| 1      | Encabezado               | DNI                                                                                                                                                  | núcleo `Paciente.documento`                                                                                    | `texto_corto` (del alta)                            |
| 1      | Encabezado               | Fecha de nacimiento                                                                                                                                  | núcleo `Paciente.fechaNacimiento`                                                                              | `fecha`                                             |
| 1      | Encabezado               | Edad                                                                                                                                                 | núcleo, derivada de la fecha de nacimiento                                                                     | calculado, solo lectura                             |
| 1      | Encabezado               | Domicilio                                                                                                                                            | núcleo `Paciente.domicilio`                                                                                    | `texto_corto`                                       |
| 1      | Encabezado               | Teléfono                                                                                                                                             | núcleo `Paciente.telefono`                                                                                     | `texto_corto`                                       |
| 1      | Encabezado               | Peso (kg)                                                                                                                                            | `evaluacion_inicial.peso-kg`                                                                                   | `numero` con unidad y rango                         |
| 1      | Encabezado               | Estatura (cm)                                                                                                                                        | `evaluacion_inicial.estatura-cm`                                                                               | `numero` con unidad y rango                         |
| 1      | Encabezado               | Ocupación                                                                                                                                            | núcleo `Paciente.ocupacion`                                                                                    | `texto_corto`                                       |
| 1      | Emergencia               | Nombre                                                                                                                                               | núcleo `Paciente.contactoEmergencia.nombre`                                                                    | `texto_corto`                                       |
| 1      | Emergencia               | Teléfono                                                                                                                                             | núcleo `Paciente.contactoEmergencia.telefono`                                                                  | `texto_corto`                                       |
| 1      | Emergencia               | Vínculo                                                                                                                                              | núcleo `Paciente.contactoEmergencia.vinculo`                                                                   | `texto_corto`                                       |
| 1      | Motivo de consulta       | Motivo de consulta                                                                                                                                   | núcleo `Motivo.motivo`                                                                                         | `texto_largo`                                       |
| 1      | Motivo de consulta       | Tiempo de evolución                                                                                                                                  | núcleo `Motivo.tiempoEvolucion`                                                                                | `texto_corto`                                       |
| 1      | Motivo de consulta       | Síntomas principales                                                                                                                                 | núcleo `Motivo.sintomas`                                                                                       | `texto_largo`                                       |
| 1      | Ant. heredofamiliares    | Diabetes mellitus                                                                                                                                    | `antecedentes.ant-heredofamiliares` opción `diabetes-mellitus`                                                 | `opcion_multiple` casilla                           |
| 1      | Ant. heredofamiliares    | Hipertensión arterial                                                                                                                                | opción `hipertension-arterial`                                                                                 | casilla                                             |
| 1      | Ant. heredofamiliares    | Cardiopatías                                                                                                                                         | opción `cardiopatias`                                                                                          | casilla                                             |
| 1      | Ant. heredofamiliares    | Alteraciones circulatorias                                                                                                                           | opción `alteraciones-circulatorias`                                                                            | casilla                                             |
| 1      | Ant. heredofamiliares    | Enfermedad renal                                                                                                                                     | opción `enfermedad-renal`                                                                                      | casilla                                             |
| 1      | Ant. heredofamiliares    | Enfermedad tiroidea                                                                                                                                  | opción `enfermedad-tiroidea`                                                                                   | casilla                                             |
| 1      | Ant. heredofamiliares    | Cáncer                                                                                                                                               | opción `cancer`                                                                                                | casilla                                             |
| 1      | Ant. heredofamiliares    | Enfermedades dermatológicas                                                                                                                          | opción `enfermedades-dermatologicas`                                                                           | casilla                                             |
| 1      | Ant. heredofamiliares    | Hallux valgus                                                                                                                                        | opción `hallux-valgus`                                                                                         | casilla                                             |
| 1      | Ant. heredofamiliares    | Úlceras o amputaciones                                                                                                                               | opción `ulceras-o-amputaciones`                                                                                | casilla                                             |
| 1      | Ant. heredofamiliares    | Otros                                                                                                                                                | opción `otros` + `antecedentes.ant-heredofamiliares-otros`                                                     | casilla + `texto_corto`                             |
| 1      | Ant. heredofamiliares    | Niega antecedentes relevantes                                                                                                                        | opción `niega-antecedentes-relevantes` (excluyente)                                                            | casilla excluyente                                  |
| 1      | Ant. heredofamiliares    | Familiar y observaciones                                                                                                                             | `antecedentes.ant-familiar-observaciones`                                                                      | `texto_largo`                                       |
| 1      | Ant. personales          | Diabetes                                                                                                                                             | `antecedentes.ant-personales` opción `diabetes` (mismo catálogo, ámbito personal)                              | casilla                                             |
| 1      | Ant. personales          | HTA                                                                                                                                                  | opción `hta`                                                                                                   | casilla                                             |
| 1      | Ant. personales          | Cardiopatía                                                                                                                                          | opción `cardiopatia`                                                                                           | casilla                                             |
| 1      | Ant. personales          | Alteración circulatoria                                                                                                                              | opción `alteracion-circulatoria`                                                                               | casilla                                             |
| 1      | Ant. personales          | Enfermedad renal                                                                                                                                     | opción `enfermedad-renal`                                                                                      | casilla                                             |
| 1      | Ant. personales          | Enfermedad tiroidea                                                                                                                                  | opción `enfermedad-tiroidea`                                                                                   | casilla                                             |
| 1      | Ant. personales          | Cáncer                                                                                                                                               | opción `cancer`                                                                                                | casilla                                             |
| 1      | Ant. personales          | Enfermedad dermatológica                                                                                                                             | opción `enfermedad-dermatologica`                                                                              | casilla                                             |
| 1      | Ant. personales          | Enfermedad respiratoria                                                                                                                              | opción `enfermedad-respiratoria`                                                                               | casilla                                             |
| 1      | Ant. personales          | Hepatitis                                                                                                                                            | opción `hepatitis`                                                                                             | casilla                                             |
| 1      | Ant. personales          | VIH                                                                                                                                                  | opción `vih`                                                                                                   | casilla                                             |
| 1      | Ant. personales          | Tuberculosis                                                                                                                                         | opción `tuberculosis`                                                                                          | casilla                                             |
| 1      | Ant. personales          | Tratamiento anticoagulante                                                                                                                           | opción `tratamiento-anticoagulante`                                                                            | casilla                                             |
| 1      | Ant. personales          | Quimioterapia                                                                                                                                        | opción `quimioterapia`                                                                                         | casilla                                             |
| 1      | Ant. personales          | Alergias                                                                                                                                             | opción `alergias`                                                                                              | casilla                                             |
| 1      | Ant. personales          | Cirugías previas                                                                                                                                     | opción `cirugias-previas`                                                                                      | casilla                                             |
| 1      | Ant. personales          | Prótesis                                                                                                                                             | opción `protesis`                                                                                              | casilla                                             |
| 1      | Ant. personales          | Otros                                                                                                                                                | opción `otros` + `antecedentes.ant-personales-otros`                                                           | casilla + `texto_corto`                             |
| 1      | Medicación               | Medicación habitual                                                                                                                                  | `antecedentes.medicacion-habitual`                                                                             | `texto_largo`                                       |
| 1      | Alergias                 | Alergias conocidas                                                                                                                                   | `antecedentes.alergias-conocidas` (núcleo `Alergias` estructurado a futuro)                                    | `texto_largo`                                       |
| 1      | Heridas                  | Antecedentes de heridas, úlceras o amputaciones                                                                                                      | `antecedentes.ant-heridas-ulceras-amputaciones`                                                                | `texto_largo`                                       |
| 1      | Características          | Tipo según longitud digital: Egipcio/Romano/Griego                                                                                                   | `caracteristicas-pies.tipo-longitud-digital`                                                                   | `bilateral` de `opcion_unica`                       |
| 1      | Características          | Arco plantar: Normal/Plano/Cavo                                                                                                                      | `caracteristicas-pies.arco-plantar`                                                                            | `bilateral` de `opcion_unica`                       |
| 1      | Características          | Retropié: Neutro/Valgo/Varo                                                                                                                          | `caracteristicas-pies.retropie`                                                                                | `bilateral` de `opcion_unica`                       |
| 1      | Características          | Alteraciones digitales                                                                                                                               | `caracteristicas-pies.alteraciones-digitales`                                                                  | `bilateral` de `texto_corto`                        |
| 2      | Exploración              | Cara plantar                                                                                                                                         | `exploracion-podologica.zona-cara-plantar`                                                                     | `bilateral` de `zona_corporal` con texto            |
| 2      | Exploración              | Cara dorsal                                                                                                                                          | `exploracion-podologica.zona-cara-dorsal`                                                                      | `bilateral` de `zona_corporal` con texto            |
| 2      | Exploración              | Talón y bordes                                                                                                                                       | `exploracion-podologica.zona-talon-y-bordes`                                                                   | `bilateral` de `zona_corporal` con texto            |
| 2      | Exploración              | Dedos y espacios interdigitales                                                                                                                      | `exploracion-podologica.zona-dedos-y-espacios`                                                                 | `bilateral` de `zona_corporal` con texto            |
| 2      | Exploración              | Uñas                                                                                                                                                 | `exploracion-podologica.zona-unas`                                                                             | `bilateral` de `zona_corporal` con texto            |
| 2      | Exploración              | Otras observaciones                                                                                                                                  | `exploracion-podologica.otras-observaciones`                                                                   | `bilateral` de `texto_largo`                        |
| 2      | Vascular/neurológica     | Coloración                                                                                                                                           | `exploracion-vascular.coloracion`                                                                              | `bilateral` de `texto_corto`                        |
| 2      | Vascular/neurológica     | Temperatura                                                                                                                                          | `exploracion-vascular.temperatura`                                                                             | `bilateral` de `texto_corto`                        |
| 2      | Vascular/neurológica     | Pulso pedio: Presente/Disminuido/Ausente                                                                                                             | `exploracion-vascular.pulso-pedio`                                                                             | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Pulso tibial posterior: Presente/Disminuido/Ausente                                                                                                  | `exploracion-vascular.pulso-tibial-posterior`                                                                  | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Llenado capilar: Normal/Retardado                                                                                                                    | `exploracion-vascular.llenado-capilar`                                                                         | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Edema: Ausente/Leve/Moderado/Severo                                                                                                                  | `exploracion-vascular.edema`                                                                                   | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Sensibilidad superficial: Conservada/Disminuida/Ausente                                                                                              | `exploracion-vascular.sensibilidad-superficial`                                                                | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Monofilamento: Conservado/Alterado/No realizado                                                                                                      | `exploracion-vascular.monofilamento`                                                                           | `bilateral` de `opcion_unica`                       |
| 2      | Vascular/neurológica     | Dolor — localización                                                                                                                                 | `exploracion-vascular.dolor-localizacion`                                                                      | `bilateral` de `texto_corto`                        |
| 2      | Vascular/neurológica     | Dolor — intensidad /10                                                                                                                               | `exploracion-vascular.dolor-intensidad`                                                                        | `bilateral` de `escala` 0–10                        |
| 2      | Vascular/neurológica     | Piel                                                                                                                                                 | `exploracion-vascular.piel`                                                                                    | `bilateral` de `texto_corto`                        |
| 2      | Evaluación ungueal       | Dedo 1 (hallux) a 5, pie izquierdo                                                                                                                   | `evaluacion-ungueal.dedo-1` … `dedo-5` lado izquierdo                                                          | `zona_corporal` por uña (`PIE-UNA-1`…`5`) con texto |
| 2      | Evaluación ungueal       | Dedo 1 (hallux) a 5, pie derecho                                                                                                                     | los mismos códigos, lado derecho                                                                               | ídem                                                |
| 2      | Evaluación ungueal       | Referencias sugeridas (engrosamiento, cambio de color, fragilidad, deformación, onicocriptosis, desprendimiento, hematoma, sospecha de onicomicosis) | catálogo `alteraciones-ungueales` de la plantilla Jujuy                                                        | sugerencias insertables, sin cerrar el texto libre  |
| 2      | Localización de lesiones | Lesión o alteración                                                                                                                                  | `lesiones.tabla` columna `lesion`                                                                              | `tabla_repetible`, columna `texto_corto`            |
| 2      | Localización de lesiones | Pie                                                                                                                                                  | columna `pie`                                                                                                  | columna `opcion_unica` izquierdo/derecho            |
| 2      | Localización de lesiones | Cara o región                                                                                                                                        | columna `cara-o-region`                                                                                        | columna `zona_corporal` u `opcion_unica`            |
| 2      | Localización de lesiones | Localización exacta                                                                                                                                  | columna `localizacion-exacta`                                                                                  | columna `texto_corto`                               |
| 2      | Localización de lesiones | Características                                                                                                                                      | columna `caracteristicas`                                                                                      | columna `texto_corto`                               |
| 3      | Procedimientos           | Antisepsia inicial                                                                                                                                   | `tratamiento.procedimientos` opción `antisepsia-inicial`                                                       | `bilateral` de `opcion_multiple` casilla            |
| 3      | Procedimientos           | Onicotomía                                                                                                                                           | opción `onicotomia`                                                                                            | casilla                                             |
| 3      | Procedimientos           | Limpieza de surcos                                                                                                                                   | opción `limpieza-de-surcos`                                                                                    | casilla                                             |
| 3      | Procedimientos           | Fresado ungueal                                                                                                                                      | opción `fresado-ungueal`                                                                                       | casilla                                             |
| 3      | Procedimientos           | Deslaminación de hiperqueratosis                                                                                                                     | opción `deslaminacion-hiperqueratosis`                                                                         | casilla                                             |
| 3      | Procedimientos           | Enucleación de heloma                                                                                                                                | opción `enucleacion-heloma`                                                                                    | casilla                                             |
| 3      | Procedimientos           | Tratamiento conservador de onicocriptosis                                                                                                            | opción `tratamiento-onicocriptosis`                                                                            | casilla                                             |
| 3      | Procedimientos           | Ortonixia                                                                                                                                            | opción `ortonixia`                                                                                             | casilla                                             |
| 3      | Procedimientos           | Curación                                                                                                                                             | opción `curacion`                                                                                              | casilla                                             |
| 3      | Procedimientos           | Descarga o protección                                                                                                                                | opción `descarga-o-proteccion`                                                                                 | casilla                                             |
| 3      | Procedimientos           | Órtesis                                                                                                                                              | opción `ortesis`                                                                                               | casilla                                             |
| 3      | Procedimientos           | Hidratación                                                                                                                                          | opción `hidratacion`                                                                                           | casilla                                             |
| 3      | Procedimientos           | Antisepsia final                                                                                                                                     | opción `antisepsia-final`                                                                                      | casilla                                             |
| 3      | Procedimientos           | Educación y recomendaciones                                                                                                                          | opción `educacion-y-recomendaciones`                                                                           | casilla                                             |
| 3      | Procedimientos           | Derivación (como procedimiento)                                                                                                                      | opción `derivacion`                                                                                            | casilla                                             |
| 3      | Procedimientos           | Fotografía clínica autorizada                                                                                                                        | opción `fotografia-clinica-autorizada` (con advertencia si no hay consentimiento vigente)                      | casilla                                             |
| 3      | Procedimientos           | Otro                                                                                                                                                 | opción `otro` + `tratamiento.procedimiento-otro`                                                               | casilla + `texto_corto`                             |
| 3      | Procedimientos           | Próximo control                                                                                                                                      | opción `proximo-control` + `tratamiento.proximo-control`                                                       | casilla + `fecha`                                   |
| 3      | Tratamiento              | Descripción del procedimiento                                                                                                                        | `tratamiento.descripcion`                                                                                      | `texto_largo`                                       |
| 3      | Tratamiento              | Impresión podológica y conducta                                                                                                                      | `tratamiento.impresion-y-conducta` + diagnóstico CIE-10 del núcleo                                             | `texto_largo` + `cie10`                             |
| 3      | Tratamiento              | Indicaciones domiciliarias                                                                                                                           | `tratamiento.indicaciones-domiciliarias`                                                                       | `texto_largo`                                       |
| 3      | Derivación               | No requiere / Dermatología / Diabetología / Cirugía vascular / Traumatología / Clínica médica / Otra                                                 | `tratamiento.derivacion-destino` catálogo `derivaciones`                                                       | `opcion_unica`                                      |
| 3      | Derivación               | Otra: texto                                                                                                                                          | `tratamiento.derivacion-otra`                                                                                  | `texto_corto`                                       |
| 3      | Derivación               | Motivo                                                                                                                                               | `tratamiento.derivacion-motivo`                                                                                | `texto_largo`                                       |
| 3      | Derivación               | Próximo control (fecha)                                                                                                                              | `tratamiento.proximo-control`                                                                                  | `fecha`                                             |
| 3      | Constancia               | Texto declarativo de constancia                                                                                                                      | texto configurable de la plantilla de consentimiento del Colegio                                               | texto visible antes de firmar                       |
| 3      | Constancia               | Firma y aclaración del paciente                                                                                                                      | núcleo `Consentimiento.firmaPaciente`                                                                          | `firma`                                             |
| 3      | Constancia               | Firma y sello profesional                                                                                                                            | núcleo `Consentimiento.firmaProfesional`                                                                       | `firma`                                             |
| 3      | Constancia               | Fecha                                                                                                                                                | núcleo, fecha y hora del servidor                                                                              | automática                                          |
| 3      | Constancia               | «María C. Pardo MP <matrícula>» preimpreso                                                                                                           | sin equivalente: es de la plantilla personal de la autora; sale del perfil del profesional logueado (PA-4B.13) | dato del perfil                                     |
| 4 y 5  | Seguimiento              | Consulta — fecha                                                                                                                                     | núcleo: encuentro tipo `control` + entrada de evolución, fecha del servidor                                    | `fecha`                                             |
| 4 y 5  | Seguimiento              | Evolución                                                                                                                                            | `evolucion.evolucion`                                                                                          | `texto_largo`                                       |
| 4 y 5  | Seguimiento              | Dolor — localización e intensidad /10                                                                                                                | `evolucion.dolor-localizacion`, `evolucion.dolor-intensidad`                                                   | `texto_corto` + `escala` 0–10                       |
| 4 y 5  | Seguimiento              | Hallazgos PI                                                                                                                                         | `evolucion.hallazgos` lado izquierdo                                                                           | `bilateral` de `texto_largo`                        |
| 4 y 5  | Seguimiento              | Hallazgos PD                                                                                                                                         | `evolucion.hallazgos` lado derecho                                                                             | ídem                                                |
| 4 y 5  | Seguimiento              | Tratamiento                                                                                                                                          | `evolucion.tratamiento`                                                                                        | `texto_largo`                                       |
| 4 y 5  | Seguimiento              | Indicaciones                                                                                                                                         | `evolucion.indicaciones`                                                                                       | `texto_largo`                                       |
| 4 y 5  | Seguimiento              | Derivación                                                                                                                                           | `evolucion.derivacion`                                                                                         | `opcion_unica`                                      |
| 4 y 5  | Seguimiento              | Próximo control                                                                                                                                      | `evolucion.proximo-control`                                                                                    | `fecha`                                             |
| 4 y 5  | Seguimiento              | Observaciones                                                                                                                                        | `evolucion.observaciones`                                                                                      | `texto_largo`                                       |
| 4 y 5  | Seguimiento              | Bloques impresos ×14 (7 por página)                                                                                                                  | solo layout de impresión de la versión Jujuy; la lista en pantalla es ilimitada                                | sin control (layout)                                |
| 6      | En blanco                | Página sin contenido                                                                                                                                 | sin equivalente todavía; PA-4B.9                                                                               | —                                                   |
| 7      | Consentimiento           | Profesional                                                                                                                                          | núcleo `Profesional` de la sesión                                                                              | dato del perfil                                     |
| 7      | Consentimiento           | Matrícula                                                                                                                                            | núcleo `Profesional.matricula`                                                                                 | dato del perfil                                     |
| 7      | Consentimiento           | Paciente                                                                                                                                             | núcleo `Paciente` de la historia                                                                               | referencia                                          |
| 7      | Consentimiento           | DNI                                                                                                                                                  | núcleo `Paciente.documento`                                                                                    | referencia                                          |
| 7      | Consentimiento           | Fecha                                                                                                                                                | núcleo `Consentimiento.firmadoEn`                                                                              | automática                                          |
| 7      | Consentimiento           | Tutor o responsable legal + DNI + vínculo                                                                                                            | núcleo `Consentimiento.tutor`                                                                                  | `texto_corto` × 3, condicional                      |
| 7      | Procedimiento autorizado | Onicotomía                                                                                                                                           | `consentimiento.procedimientos` opción `onicotomia`                                                            | `opcion_multiple` casilla                           |
| 7      | Procedimiento autorizado | Fresado ungueal                                                                                                                                      | opción `fresado-ungueal`                                                                                       | casilla                                             |
| 7      | Procedimiento autorizado | Tratamiento conservador de onicocriptosis                                                                                                            | opción `tratamiento-onicocriptosis`                                                                            | casilla                                             |
| 7      | Procedimiento autorizado | Ortonixia                                                                                                                                            | opción `ortonixia`                                                                                             | casilla                                             |
| 7      | Procedimiento autorizado | Eliminación de hiperqueratosis o callosidades                                                                                                        | opción `eliminacion-hiperqueratosis`                                                                           | casilla                                             |
| 7      | Procedimiento autorizado | Enucleación de heloma                                                                                                                                | opción `enucleacion-heloma`                                                                                    | casilla                                             |
| 7      | Procedimiento autorizado | Curación                                                                                                                                             | opción `curacion`                                                                                              | casilla                                             |
| 7      | Procedimiento autorizado | Órtesis o descarga                                                                                                                                   | opción `ortesis-o-descarga`                                                                                    | casilla                                             |
| 7      | Procedimiento autorizado | Otro + texto                                                                                                                                         | opción `otro` + `consentimiento.procedimiento-otro`                                                            | casilla + `texto_corto`                             |
| 7      | Información recibida     | Tres párrafos declarativos                                                                                                                           | texto legal versionado de la plantilla de consentimiento                                                       | texto visible antes de firmar                       |
| 7      | Fotografías              | Autorizo / No autorizo fotografías clínicas                                                                                                          | núcleo `Consentimiento.autorizaFotografias`                                                                    | `opcion_unica` separada                             |
| 7      | Aceptación               | Párrafo de aceptación                                                                                                                                | texto legal versionado                                                                                         | texto visible                                       |
| 7      | Aceptación               | Firma del paciente o responsable + aclaración + DNI                                                                                                  | núcleo `Consentimiento.firmaPaciente`                                                                          | `firma`                                             |
| 7      | Aceptación               | Firma y sello profesional + aclaración + fecha                                                                                                       | núcleo `Consentimiento.firmaProfesional`                                                                       | `firma`                                             |
| 7      | Observaciones            | Observaciones adicionales                                                                                                                            | `consentimiento.observaciones`                                                                                 | `texto_largo`                                       |

La tabla es exhaustiva respecto de la transcripción: todos los campos, casillas y opciones de las 7 páginas están contemplados o marcados como sin equivalente.

### Preguntas abiertas para María, el Colegio o el diseño genérico

Conservadas de la versión anterior y numeradas en continuidad:

- **PA-4B.1.** Obligatoriedad de cada campo: ¿qué campos no pueden quedar vacíos para confirmar la evaluación inicial y cada evolución? ¿«Niega antecedentes relevantes» es excluyente?
- **PA-4B.2.** Firma: ¿vale la firma trazada en pantalla, la aclaración con confirmación, la firma en papel escaneada, o se exige papel siempre? ¿Qué validez se requiere para la firma electrónica en el marco de la Ley 26.529? No se afirma validez legal sin respuesta.
- **PA-4B.3.** ¿El contacto de emergencia es obligatorio? ¿Para todos los pacientes o según criterio?
- **PA-4B.4.** Fotografías clínicas: ¿la autorización es por historia, por visita o por foto? ¿Cuánto tiempo se conservan? ¿Se renueva?
- **PA-4B.5.** Revocación: si el paciente retira el consentimiento o la autorización de fotografías, ¿qué pasa con la atención en curso y con las fotografías ya tomadas?
- **PA-4B.6.** ¿Quién ve la historia además del profesional tratante? ¿Es por profesional o compartida entre profesionales de la misma institución? ¿Presidencia o secretaría ven algo sin contenido clínico?
- **PA-4B.7.** ¿Cuál es la correspondencia exacta entre las zonas de exploración de la plantilla y los códigos de `catalogo_zonas`? ¿Falta alguna zona (tobillo separado, ver PA-4A.12)?
- **PA-4B.8.** ¿El consentimiento se firma por procedimiento o por tratamiento completo? ¿Uno nuevo en cada evaluación o en cada sesión?
- **PA-4B.9.** Uso de la página 6 en blanco de la plantilla: ¿diagrama de pies, fotos, página en blanco para anotaciones a mano, o se omite en el PDF?
- **PA-4B.10.** ¿La copia impresa o en PDF lleva marca de agua «Copia»? ¿Hay un «original» que queda solo en el sistema?
- **PA-4B.11.** ¿El borrador se guarda en el servidor (propuesta) o el Colegio prefiere que nada quede hasta confirmar?
- **PA-4B.12.** El «N.º de historia»: ¿qué formato tiene? ¿Lo asigna el sistema o el profesional?
- **PA-4B.13.** La constancia trae preimpreso «María C. Pardo MP <matrícula>» por ser su plantilla personal: ¿el sistema imprime el nombre y la matrícula del profesional logueado? (propuesta: sí; confirmar).
- **PA-4B.14.** Menores de edad o pacientes con tutor: ¿desde qué edad firma el paciente? ¿Se exige vínculo documentado?
- **PA-4B.15.** Plazo de conservación de la historia clínica y de los consentimientos: ¿cuántos años y qué pasa después?
- **PA-4B.16.** ¿El consentimiento se firma antes de la primera atención o puede firmarse después? ¿Qué pasa si el paciente se niega a firmar pero acepta verbalmente?
- **PA-4B.17.** ¿La edad se calcula siempre de la fecha de nacimiento o queda la escrita en la evaluación?
- **PA-4B.18.** Administración de plantillas: ¿`administrador_institucion` alcanza, o hace falta alguna habilitación o aprobación extra (presidencia, plataforma)? ¿Dónde vive la ruta, en `(panel)`?
- **PA-4B.19.** ¿Las plantillas base de plataforma las administra `administrador_plataforma`? ¿Con qué pantallas? Fuera de esta spec hasta que se responda.
- **PA-4B.20.** ¿Qué cambios exigen versión nueva y cuáles se permiten sobre una versión publicada (agregar campo opcional, renombrar etiqueta)? ¿Cómo se migran o reinterpretan las respuestas registradas con versiones anteriores?
- **PA-4B.21.** ¿Qué instituciones además del Colegio usarían la historia clínica genérica y con qué especialidades?
- **PA-4B.22.** ¿Los catálogos compartidos de antecedentes y procedimientos los administra la plataforma o cada institución?
- **PA-4B.23.** ¿Se necesita interoperabilidad FHIR real alguna vez, o alcanza con el mapeo documentado (`fhirPath`)?
- **PA-4B.24.** ¿El diagnóstico CIE-10 es obligatorio en la impresión podológica y conducta?

## 15. Desglose de tareas

### Diagramas

```mermaid
stateDiagram-v2
  [*] --> borrador: createPlantillaVersion (copia de base o versión anterior)
  borrador --> borrador: updatePlantillaVersionBorrador (secciones, campos, catálogos)
  borrador --> publicada: publishPlantillaVersion (inmutable)
  publicada --> retirada: cuando una versión nueva la reemplaza
  borrador --> [*]: eliminado_en (borrado lógico)
  note right of publicada
    Los encuentros registrados con esta versión
    se muestran siempre con su definición.
  end note
```

```mermaid
flowchart LR
  A[Historia sin encuentros] --> B[Iniciar evaluación inicial]
  B --> C[RenderizadorHc carga la definición de la versión vigente]
  C --> D[Wizard por secciones: guardado por paso en servidor]
  D --> E{¿Tipo de campo?}
  E --> F[Control simple: texto, número, fecha, casillas, radios, escala]
  E --> G[bilateral: lado a lado izq/der]
  E --> H[zona_corporal: mapa 3D + código CIE-10 confirmado]
  E --> I[tabla_repetible / firma / adjunto]
  F --> J[Resumen]
  G --> J
  H --> J
  I --> J
  J --> K[Cerrar encuentro con firma profesional: inmutable]
```

```mermaid
stateDiagram-v2
  [*] --> pendiente
  pendiente --> vigente: firman paciente o responsable y profesional
  vigente --> revocado: revocación (entrada nueva, con alcance)
  vigente --> vigente: sin edición ni borrado
```

```mermaid
flowchart LR
  A[administrador_institucion con plantilla_hc.leer] --> B[Listado de plantillas /panel/plantillas-hc]
  B --> C[Nueva versión: borrador o copia de la base]
  C --> D[Editor: secciones, campos, catálogos, obligatoriedad]
  D --> E[Vista previa del formulario con datos ficticios]
  D --> F[Vista previa del PDF por layout]
  E --> G{¿Revisada?}
  F --> G
  G -->|no| D
  G -->|sí, con plantilla_hc.publicar| H[Publicar versión: AlertDialog de irreversibilidad]
  H --> I[publicada e inmutable: los encuentros nuevos la usan]
  I --> J[Los registros viejos se muestran con su versión]
```

En ningún paso de este flujo se muestran respuestas ni datos clínicos de pacientes: la administración opera solo sobre definiciones.

### Tareas

| Tarea   | Qué incluye                                                                                                                                    | Terminado cuando                                                                     |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| T-4B.01 | Implementar `RenderizadorHc` con el catálogo de tipos de campo → control accesible, incluido el aviso de tipo desconocido.                     | Unitarios por tipo verdes; `renderizador.spec.ts` verde; axe sin violaciones serias. |
| T-4B.02 | Implementar `WizardEncuentro` con lista de pasos accesible, guardado por paso en servidor y reanudación.                                       | `encuentro.spec.ts` y `borrador.spec.ts` verdes.                                     |
| T-4B.03 | Implementar `CampoBilateral` (fieldset/legend, orden izquierdo-derecho, pestañas en mobile, «Copiar del otro lado» con confirmación).          | `bilateral.spec.ts` verde en 360 px y 1440 px.                                       |
| T-4B.04 | Implementar `CampoZonaCorporal` conectado al mapa 3D del anexo A, exigiendo zona, código CIE-10 y confirmación.                                | `zona.spec.ts` verde; ningún test crea afección sin confirmar.                       |
| T-4B.05 | Implementar validación cliente derivada del JSON Schema de la versión y mapeo de punteros JSON de `400 RESPUESTAS_INVALIDAS` a campos.         | Unitarios del validador y del mapeo de punteros verdes.                              |
| T-4B.06 | Implementar lectura de registros con la versión con la que se crearon y aviso de versión.                                                      | `versiones.spec.ts` verde.                                                           |
| T-4B.07 | Implementar seguimiento con evoluciones ilimitadas y corrección como entrada nueva.                                                            | `seguimiento.spec.ts` verde con más de 14 evoluciones.                               |
| T-4B.08 | Implementar consentimiento con textos versionados, casilla de fotografías separada, captura de firma accesible y sus alternativas.             | `consentimiento.spec.ts` verde con las tres vías de firma.                           |
| T-4B.09 | Implementar vista de impresión A4 por layout de versión, con el layout Jujuy fiel a la referencia.                                             | `impresion.spec.ts` verde; test sin datos ajenos en el HTML impreso.                 |
| T-4B.10 | Implementar manejo de error de red sin pérdida de datos.                                                                                       | `errores.spec.ts` verde.                                                             |
| T-4B.11 | Verificar privacidad con dos sesiones y roles sin acceso.                                                                                      | `privacidad.spec.ts` verde sin datos clínicos en HTML/red.                           |
| T-4B.12 | Implementar administración: listar plantillas y versiones, crear versión por copia.                                                            | `admin-plantillas.spec.ts` verde.                                                    |
| T-4B.13 | Implementar editor de secciones y campos con reordenado por teclado y edición de obligatoriedad, validaciones, lateralidad, zona y `fhirPath`. | `admin-editor.spec.ts` verde solo con teclado.                                       |
| T-4B.14 | Implementar vista previa del formulario (mismo renderizador, datos ficticios) y del PDF, marcadas «Vista previa».                              | Test de vista previa verde sin escrituras.                                           |
| T-4B.15 | Implementar publicación con `AlertDialog` e inmutabilidad posterior, más historial de versiones.                                               | `admin-publicar.spec.ts` verde.                                                      |
| T-4B.16 | Implementar ajustes de catálogos por institución sin borrar ítems usados.                                                                      | `admin-catalogos.spec.ts` verde.                                                     |
| T-4B.17 | Cargar la instancia Jujuy como datos de configuración (seed) con todas las secciones de la tabla de trazabilidad.                              | La trazabilidad se renderiza campo por campo en la vista previa.                     |
| T-4B.18 | Verificar al implementar que los endpoints y DTOs publicados por el backend coinciden con la interfaz común de la sección 10.                  | Ninguna divergencia sin resolver o anotada como pedido al integrador.                |
