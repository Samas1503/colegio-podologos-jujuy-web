# Etapa 4 (anexo B) — Historia clínica podológica según la plantilla de referencia

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa base: [etapa 4 — historia clínica](etapa-4-historia-clinica.md). Anexo A: [mapa corporal interactivo y afecciones codificadas](etapa-4-anexo-mapa-corporal-y-afecciones.md). Fuente clínica: [transcripción fiel de la plantilla](../referencias/historia-clinica-podologica.md), elaborada por la podóloga del Colegio, María C. Pardo. Spec del backend: en el momento de escribir este anexo no existe `etapa-4-historia-clinica-podologica.md` en el repositorio del backend; todos los endpoints y entidades de la sección 10 son **propuestos; a alinear con la spec del backend** cuando se publique.

Convenciones del anexo: `H-4B.n` historia de usuario, `RN-4B.n` regla visible, `T-4B.nn` tarea, `PA-4B.n` pregunta abierta para María (la autora de la plantilla) o para el Colegio. Ejemplos ficticios: paciente `Ana Ejemplo`, documento `00000000`, teléfono `+540000000000`, correo `persona@ejemplo.invalid`.

## 1. Objetivo y alcance

Llevar la plantilla en papel «Historia clínica podológica» (7 páginas) a un **flujo digital fiel, organizado por secciones**, que el profesional tratante completa durante la atención: evaluación inicial, antecedentes, medicación y alergias, características de los pies, exploración podológica, exploración cutánea vascular y neurológica, evaluación ungueal, localización de lesiones, tratamiento inicial con derivación y constancia de atención, seguimiento por evoluciones y consentimiento informado con firma.

La fidelidad es a las **secciones, campos, opciones de casillas y orden** de la plantilla, no a su disposición tipográfica en pantalla. La disposición tipográfica se reproduce en la exportación a impresión/PDF (sección 8).

**Fuera de alcance.** La implementación misma (esto es solo una spec); teleconsulta; facturación y cualquier monto, precio o porcentaje; la etapa 6 en cualquier forma; fotos de lesiones (la autorización de fotografías se registra, pero la captura y almacenamiento de imágenes es pregunta abierta PA-4B.4); sugerencias o diagnóstico automático; edición o borrado de registros ya confirmados (rige el append-only de la etapa 4).

## 2. Dentro y fuera de alcance

**Dentro.** Wizard `EvaluacionPodologicaWizard` dentro de `/profesional/mis-pacientes/[historiaId]`; guardado parcial con reanudación; diseño lado a lado por pie; vinculación manual y confirmada de hallazgos con afecciones del mapa 3D del anexo A; lista ilimitada de evoluciones con el bloque de la plantilla como referencia de impresión; consentimiento informado con firma en pantalla; exportación a impresión/PDF fiel; estados de error, carga, vacío y sin permiso.

**Fuera.** Lo listado en la sección 1 y además: copiar historias desde Geblix (P-9); compartir historias entre profesionales; acceso del panel a contenido clínico; portal del paciente (el paciente no tiene cuenta en esta etapa); analítica de uso sobre pantallas clínicas.

## 3. Roles

| Rol           | Historia clínica podológica                                                         |
| ------------- | ----------------------------------------------------------------------------------- |
| `profesional` | Crea, edita borradores, confirma y consulta **solo las de sus pacientes**           |
| `presidencia` | No                                                                                  |
| `secretaria`  | No                                                                                  |
| `tesoreria`   | No                                                                                  |
| `paciente`    | Sin cuenta: no accede por interfaz; firma en la pantalla del profesional o en papel |
| Público       | No                                                                                  |

El profesional tratante es el único rol que crea y edita. El panel institucional queda como en la spec de etapa 4 (`/panel/historia-clinica` informativa, sin datos clínicos): este anexo **no amplía permisos**. Si el Colegio quiere que presidencia o secretaría vean algo de la historia podológica, es la pregunta abierta PA-4B.6. El control real es de API/RLS; la interfaz no es la barrera.

## 4. Historias de usuario

### H-4B.1 — abrir la evaluación inicial

Trazabilidad: CA-4.1. Pantalla o pieza: `/profesional/mis-pacientes/[historiaId]`, sección «Evaluación podológica».

- **Dado** un profesional ficticio con la historia de `Ana Ejemplo` abierta y sin evaluación podológica
- **Cuando** activa `getByRole('button', { name: 'Iniciar evaluación podológica' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas` (`createEvaluacionPodologica`, propuesto; a alinear con la spec del backend) con `{ id: '<uuid>', estado: 'borrador', pasoActual: 1 }`.
- **Entonces** se abre el wizard en el paso 1 «Evaluación inicial», con la lista de pasos visible y el paso actual anunciado con `aria-current="step"`.
- Test e2e: `e2e/etapa-4b/evaluacion.spec.ts › «abre la evaluación inicial»`.

### H-4B.2 — completar cada sección del wizard

Trazabilidad: CA-4.1. Pantalla o pieza: `EvaluacionPodologicaWizard`.

- **Dado** una evaluación en borrador
- **Cuando** el profesional completa los datos del paciente, antecedentes, medicación y alergias, características de los pies, exploración, evaluación ungueal, lesiones, tratamiento y avanza con `getByRole('button', { name: 'Siguiente paso' })` en cada sección.
- **Y** la API simulada responde 200 en `PATCH /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}` (`updateEvaluacionPodologica`, propuesto; a alinear con la spec del backend) por cada paso guardado.
- **Entonces** cada paso queda marcado como completo en la lista de pasos (con texto «completo», no solo color), las validaciones visibles se muestran junto al campo y en un resumen de errores, y al final se muestra el resumen antes de confirmar.
- Test e2e: `e2e/etapa-4b/wizard.spec.ts › «completa todos los pasos y ve el resumen»`.

### H-4B.3 — guardado parcial y reanudación

Trazabilidad: CA-4.1. Pantalla o pieza: `EvaluacionPodologicaWizard`.

- **Dado** el profesional completó tres pasos y toca `getByRole('button', { name: 'Guardar y seguir después' })` y cierra la pestaña
- **Cuando** vuelve a abrir la historia al día siguiente.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}` (`getEvaluacionPodologica`, propuesto) con `estado: 'borrador'` y los tres pasos con datos.
- **Entonces** la historia muestra «Evaluación en borrador, paso 4 de 10» y `getByRole('button', { name: 'Continuar evaluación' })` la reabre exactamente donde quedó, con todos los valores cargados.
- Test e2e: `e2e/etapa-4b/borrador.spec.ts › «reanuda un borrador guardado»`.

### H-4B.4 — pie izquierdo y derecho lado a lado

Trazabilidad: CA-4.1. Pantalla o pieza: pasos «Características de los pies», «Exploración podológica», «Exploración vascular y neurológica», «Evaluación ungueal», «Tratamiento inicial».

- **Dado** el wizard abierto en un viewport de escritorio (≥ 768 px)
- **Cuando** el profesional recorre un paso por pie.
- **Entonces** se ven dos columnas con encabezados «Pie izquierdo» a la izquierda y «Pie derecho» a la derecha —el mismo orden de columnas que usa la plantilla—, cada columna es un `<fieldset>` con `<legend>` del pie, y en mobile (360 px) las columnas se reemplazan por pestañas «Pie izquierdo» / «Pie derecho» con `getByRole('tab', { name: 'Pie derecho' })` y una acción explícita `getByRole('button', { name: 'Copiar del otro pie' })` que copia valores solo tras confirmar y nunca presupone que ambos pies son iguales.
- Test e2e: `e2e/etapa-4b/lado-a-lado.spec.ts › «muestra ambos pies y copia solo con confirmación»`.

### H-4B.5 — marcar una zona de exploración que se refleja en el mapa 3D

Trazabilidad: CA-4A.1. Pantalla o pieza: paso «Exploración podológica» + `MapaCorporal3D` del anexo A.

- **Dado** el profesional escribe un hallazgo en la zona «Cara plantar» del pie izquierdo
- **Cuando** activa `getByRole('button', { name: 'Ubicar en el mapa' })` junto al hallazgo, elige la zona «Cabeza del metatarsiano 1» en el mapa 3D (o en la lista equivalente), elige un código CIE-10 del catálogo y confirma con `getByRole('button', { name: 'Registrar afección' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones` (`createAfeccion` del anexo A).
- **Entonces** el hallazgo queda vinculado a esa afección con su código y zona visibles en el formulario, y el marcador aparece en el mapa; ninguna afección se crea automáticamente por escribir texto: siempre hay elección de zona, de código y confirmación del profesional.
- Test e2e: `e2e/etapa-4b/mapa.spec.ts › «vincula un hallazgo con una afección del mapa»`.

### H-4B.6 — evaluación ungueal por dedo

Trazabilidad: CA-4.1. Pantalla o pieza: paso «Evaluación ungueal».

- **Dado** el paso «Evaluación ungueal» abierto
- **Cuando** el profesional registra «engrosamiento» en el dedo 1 (hallux) del pie derecho usando `getByRole('textbox', { name: /Dedo 1.*pie derecho/i })`.
- **Y** la API simulada responde 200 en `updateEvaluacionPodologica` con la grilla ungueal guardada.
- **Entonces** la grilla de 2 filas (pie izquierdo, pie derecho) por 5 columnas (dedos 1 a 5, con el 1 rotulado «Hallux») muestra el texto, se ofrecen las referencias de la plantilla (engrosamiento, cambio de color, fragilidad, deformación, onicocriptosis, desprendimiento, hematoma o sospecha de onicomicosis) como sugerencias de texto visibles —no como catálogo cerrado— y cada celda es alcanzable por teclado con nombre accesible «Dedo N, pie izquierdo/derecho».
- Test e2e: `e2e/etapa-4b/ungueal.spec.ts › «registra una alteración ungueal por dedo»`.

### H-4B.7 — exploración vascular y neurológica

Trazabilidad: CA-4.1. Pantalla o pieza: paso «Exploración cutánea vascular y neurológica».

- **Dado** el paso abierto
- **Cuando** el profesional marca «Pulso pedio: Disminuido» en el pie izquierdo con `getByRole('radio', { name: /Pulso pedio.*disminuido.*pie izquierdo/i })` y completa dolor con localización «talón» e intensidad `4` en `getByRole('spinbutton', { name: /Intensidad del dolor.*pie izquierdo/i })`.
- **Y** la API simulada responde 200 en `updateEvaluacionPodologica`.
- **Entonces** la intensidad se valida entre 0 y 10 con mensaje visible si se sale del rango, y todas las filas (coloración, temperatura, pulsos, llenado capilar, edema, sensibilidad superficial, monofilamento, dolor, piel) quedan agrupadas por pie con sus opciones exactas de la plantilla.
- Test e2e: `e2e/etapa-4b/vascular.spec.ts › «registra pulsos, monofilamento y dolor por pie»`.

### H-4B.8 — tratamiento con derivación y constancia de atención

Trazabilidad: CA-4.1. Pantalla o pieza: paso «Tratamiento inicial».

- **Dado** el paso «Tratamiento inicial» abierto
- **Cuando** marca procedimientos por pie (`getByRole('checkbox', { name: /Onicotomía.*pie derecho/i })`), elige derivación «Dermatología» con `getByRole('radio', { name: 'Dermatología' })`, escribe el motivo y confirma la constancia de atención con la firma del paciente en `getByRole('button', { name: 'Firmar constancia' })`.
- **Y** la API simulada responde 200 en `updateEvaluacionPodologica` y 201 en el endpoint de firma (propuesto; ver sección 10).
- **Entonces** los 16 procedimientos de la plantilla se ofrecen por pie, la derivación ofrece exactamente las opciones de la plantilla («No requiere», «Dermatología», «Diabetología», «Cirugía vascular», «Traumatología», «Clínica médica», «Otra» con texto), y la constancia cita el texto de la plantilla antes de firmar.
- Test e2e: `e2e/etapa-4b/tratamiento.spec.ts › «registra procedimientos, derivación y constancia»`.

### H-4B.9 — agregar evolución o seguimiento

Trazabilidad: CA-4.1. Pantalla o pieza: sección «Seguimiento» del detalle de historia.

- **Dado** una evaluación confirmada
- **Cuando** el profesional activa `getByRole('button', { name: 'Agregar evolución' })`, completa fecha, evolución, dolor (localización e intensidad), hallazgos de ambos pies, tratamiento, indicaciones, derivación, próximo control y observaciones, y guarda con `getByRole('button', { name: 'Guardar evolución' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}/evoluciones` (`createEvolucionPodologica`, propuesto; a alinear con la spec del backend).
- **Entonces** la evolución aparece al inicio de la lista de seguimiento, la lista es **ilimitada** (la plantilla trae 14 bloques impresos solo como referencia de impresión: en pantalla no hay tope de 14), y la evolución guardada no se puede editar ni borrar: una corrección es una evolución nueva vinculada, según el append-only de la etapa 4.
- Test e2e: `e2e/etapa-4b/seguimiento.spec.ts › «agrega una evolución sin tope de 14»`.

### H-4B.10 — consentimiento informado y autorización de fotografías

Trazabilidad: CA-4.1. Pantalla o pieza: paso «Consentimiento informado» (también accesible como documento independiente de la historia, PA-4B.8).

- **Dado** el paso «Consentimiento informado» abierto
- **Cuando** se completan paciente, DNI y —en caso de corresponder— tutor o responsable legal con DNI y vínculo; se marcan los procedimientos autorizados de la lista exacta de la plantilla; la paciente marca «Autorizo» o «No autorizo» en `getByRole('radio', { name: 'Autorizo fotografías clínicas' })` como casilla separada; y firman paciente/responsable y profesional con `getByRole('button', { name: 'Firmar consentimiento' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/consentimientos` (`createConsentimiento`, propuesto; a alinear con la spec del backend) con fecha y hora del servidor.
- **Entonces** el consentimiento muestra los textos declarativos de la plantilla antes de firmar, queda en estado «firmado» e **inalterable** (toda corrección es una entrada nueva), y la autorización de fotografías queda registrada por separado del consentimiento del procedimiento.
- Test e2e: `e2e/etapa-4b/consentimiento.spec.ts › «firma el consentimiento con autorización separada»`.

### H-4B.11 — exportar a impresión o PDF fiel a la plantilla

Trazabilidad: CA-4.1. Pantalla o pieza: vista de impresión de la evaluación.

- **Dado** una evaluación confirmada con evoluciones
- **Cuando** el profesional activa `getByRole('button', { name: 'Imprimir o guardar en PDF' })`.
- **Entonces** se abre la vista de impresión A4 con las mismas secciones y orden de la plantilla, la tabla de seguimiento usa bloques idénticos a los de las páginas 4 y 5 (siete por página), el crédito «Historia clínica podológica • María C. Pardo • Página N» aparece en el pie solo donde la plantilla lo imprime, y el documento contiene únicamente datos de ese paciente; el tratamiento de la página 6 en blanco y la marca de agua «Copia» dependen de PA-4B.9 y PA-4B.10.
- Test e2e: `e2e/etapa-4b/impresion.spec.ts › «imprime fiel a la plantilla y sin datos ajenos»`.

### H-4B.12 — error de red sin perder datos

Trazabilidad: CA-4.1. Pantalla o pieza: `EvaluacionPodologicaWizard`.

- **Dado** el profesional escribió datos en un paso
- **Cuando** la API simulada responde error de red o 500 al guardar el paso.
- **Entonces** se muestra «No pudimos guardar este paso. Lo que escribió sigue en pantalla: revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`, los valores escritos permanecen en el formulario en memoria, y nada se copia a `localStorage` ni `sessionStorage` (RN-4B.4); al recuperar la conexión y reintentar, el paso se guarda sin reescribir.
- Test e2e: `e2e/etapa-4b/errores.spec.ts › «un error de red no pierde lo escrito»`.

### H-4B.13 — sin permiso o historia ajena

Trazabilidad: CA-4.3. Pantalla o pieza: todas las de este anexo.

- **Dado** un profesional que abre la evaluación de una historia de otro profesional, o un rol de panel que abre la URL directa.
- **Cuando** la API simulada responde 404 uniforme `NO_ENCONTRADO` o 403 `SIN_PERMISO` sin cuerpo con datos clínicos.
- **Entonces** se muestra el estado «No tiene acceso a esta historia» ya definido en etapa 4, sin renderizar ningún campo clínico, sin abrir stream del anexo A y con el título de pestaña genérico. La aserción accesible principal es `getByRole('heading', { name: 'No tiene acceso a esta historia' })`.
- Test e2e: `e2e/etapa-4b/privacidad.spec.ts › «no muestra evaluación ni consentimiento de historia ajena»`.

## 5. Reglas de negocio visibles en la UI

- **RN-4B.1.** La evaluación tiene dos estados: `borrador` (editable por pasos) y `confirmada` (inalterable). Confirmar es una acción explícita al final del resumen. Las correcciones posteriores son entradas nuevas según el append-only de la etapa 4; nunca hay «editar» ni «borrar» sobre lo confirmado.
- **RN-4B.2.** El guardado es por paso y no es optimista: el avance al paso siguiente y la marca «Guardado» esperan el 200 de la API.
- **RN-4B.3.** Obligatoriedad «a confirmar con María» (PA-4B.1) salvo que la plantilla lo marque; en la implementación inicial ningún campo clínico bloquea el guardado parcial, pero el resumen final lista los campos vacíos antes de confirmar.
- **RN-4B.4.** Ningún dato clínico va a `localStorage` ni `sessionStorage`: el borrador se guarda en el servidor (decisión propuesta; si el backend no lo admite, PA-4B.11). Lo escrito y aún no guardado vive solo en la memoria de la pantalla.
- **RN-4B.5.** Hereda todas las RN-4 de la etapa 4: sin caché compartida, `no-store`, sin prefetch, títulos genéricos, sin datos personales en URL, sin datos clínicos en logs ni analítica.
- **RN-4B.6.** La acción «Copiar del otro pie» es explícita, pide confirmación y copia solo el paso actual; nunca se presupone simetría entre pies.
- **RN-4B.7.** Ningún texto libre crea afecciones del mapa por sí solo: vincular un hallazgo exige zona elegida, código CIE-10 elegido por el profesional y confirmación (anexo A).
- **RN-4B.8.** El consentimiento firmado es inalterable. Si la persona revoca la autorización de fotografías o el consentimiento, se registra una revocación como entrada nueva con fecha y hora; el documento original no se borra (qué implica clínicamente la revocación: PA-4B.5).
- **RN-4B.9.** La lista de evoluciones es ilimitada en pantalla; el número 14 de la plantilla es solo la referencia de impresión.
- **RN-4B.10.** Nunca se inventan valores clínicos por defecto (ni «normal» ni «presente»): las casillas y radios arrancan sin marcar.

## 6. Pantallas y rutas

### Wizard de evaluación podológica

- **Ruta y grupo:** sección dentro de `/profesional/mis-pacientes/[historiaId]`, grupo `(profesional)`. Sin ruta propia con datos en la URL.
- **Propósito:** completar la evaluación inicial por secciones, en el orden de la plantilla.
- **Quién:** `profesional` propietario de la historia.
- **Componentes:** `EvaluacionPodologicaWizard` con `ListaDePasos` accesible (`<ol>` con `aria-current="step"` y texto «paso N de 10», no solo barra de progreso), `FormularioPorPie` (dos columnas `<fieldset>`/`<legend>` desde md, pestañas en mobile), `GrillaUngueal`, `TablaProcedimientos`, `CapturaFirma`, `ResumenEvaluacion`, `Alert`, `Skeleton`.
- **Datos:** endpoints propuestos de la sección 10; catálogo de zonas y afecciones por el anexo A.
- **Estados:**
  - Cargando: skeleton con la forma de la lista de pasos y de los campos del paso actual; no un spinner solo.
  - Vacío: «Todavía no hay una evaluación podológica en esta historia. Puede iniciarla cuando lo necesite.»
  - Error: «No pudimos guardar este paso. Lo que escribió sigue en pantalla: revise su conexión e intente de nuevo.» con «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Guardado: «Paso guardado» visible y anunciado por `aria-live`, solo tras el 200.
  - Éxito: resumen final con todas las secciones, campos vacíos listados y `getByRole('button', { name: 'Confirmar evaluación' })`.
- **Acciones y feedback:** «Siguiente paso», «Paso anterior», «Guardar y seguir después», saltos directos por la lista de pasos a pasos ya visitados.
- **Responsive:** una columna en mobile con pestañas por pie; dos columnas por pie desde md; ancho de lectura acotado en lg.
- **Caché:** nunca caché; `no-store`.

### Seguimiento (evoluciones)

- **Ruta y grupo:** sección «Seguimiento» del mismo detalle de historia.
- **Propósito:** lista cronológica inversa e ilimitada de evoluciones con alta nueva.
- **Quién:** `profesional` propietario.
- **Componentes:** lista de tarjetas de evolución, `Dialog` o `Sheet` con el formulario de evolución, `Empty`, `Skeleton`.
- **Datos:** `createEvolucionPodologica` y lectura dentro de `getEvaluacionPodologica` (propuestos).
- **Estados:** mismos cinco estados; vacío: «Todavía no hay evoluciones. Agregue la primera después de la próxima consulta.»
- **Acciones y feedback:** «Agregar evolución»; corrección como evolución nueva vinculada, nunca edición.
- **Responsive:** formulario en `Sheet` en mobile, `Dialog` desde md.
- **Caché:** sin caché.

### Vista de impresión

- **Ruta y grupo:** `/profesional/mis-pacientes/[historiaId]/evaluacion-podologica/imprimir` (propuesta; el id es de historia, sin datos personales), grupo `(profesional)`.
- **Propósito:** render A4 fiel a la plantilla para imprimir o guardar en PDF.
- **Quién:** `profesional` propietario. La impresión es una lectura auditada igual que cualquier vista clínica.
- **Componentes:** hojas A4 con CSS de impresión (`@page`), tablas de la plantilla.
- **Datos:** solo lectura de la evaluación confirmada y sus evoluciones.
- **Estados:** cargando, error con reintento, sin permiso igual que el resto; en la vista impresa no aparecen controles de interfaz.
- **Caché:** `no-store`; el navegador no debe cachear la hoja de impresión.

## 7. Flujos y formularios

### 7.1 Pasos del wizard, en el orden de la plantilla

| Paso | Sección de la plantilla (página)                    | Contenido                                                                                                                                                                       |
| ---- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Evaluación inicial (pág. 1)                         | Fecha, n.º de historia, datos del paciente, contacto de emergencia, motivo de consulta, tiempo de evolución, síntomas principales                                               |
| 2    | Antecedentes (pág. 1)                               | Antecedentes heredofamiliares y personales patológicos (casillas exactas), medicación habitual, alergias conocidas, antecedentes de heridas, úlceras o amputaciones             |
| 3    | Características generales de los pies (pág. 1)      | Tipo según longitud digital, arco plantar, retropié, alteraciones digitales; por pie                                                                                            |
| 4    | Exploración podológica (pág. 2)                     | Registro escrito de lesiones por zona (cara plantar, cara dorsal, talón y bordes, dedos y espacios interdigitales, uñas, otras observaciones); por pie, con «Ubicar en el mapa» |
| 5    | Exploración cutánea vascular y neurológica (pág. 2) | Coloración, temperatura, pulsos, llenado capilar, edema, sensibilidad superficial, monofilamento, dolor 0–10, piel; por pie                                                     |
| 6    | Evaluación ungueal (pág. 2)                         | Grilla por dedo 1–5 y por pie, con las referencias de la plantilla como sugerencias                                                                                             |
| 7    | Localización detallada de lesiones (pág. 2)         | Tabla de filas ilimitadas: lesión o alteración, pie, cara o región, localización exacta, características                                                                        |
| 8    | Tratamiento inicial (pág. 3)                        | Procedimientos por pie, descripción, impresión podológica y conducta, indicaciones domiciliarias, derivación, próximo control, constancia de atención con firmas                |
| 9    | Seguimiento (págs. 4 y 5)                           | Acceso a la lista de evoluciones; opcional durante la evaluación inicial                                                                                                        |
| 10   | Consentimiento informado (pág. 7)                   | Datos del paciente y tutor/responsable, procedimientos autorizados, declaraciones, autorización de fotografías, firmas, observaciones                                           |

Cada paso termina en «Resumen» antes de confirmar la evaluación.

### 7.2 Campos y controles por paso

**Paso 1 — Evaluación inicial.**

| Campo                                 | Control                                                   | Validación visible                                                                   | Obligatorio           |
| ------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------- |
| Fecha                                 | fecha                                                     | fecha válida, no futura                                                              | a confirmar con María |
| N.º de historia                       | texto corto                                               | sin formato impuesto (PA-4B.12)                                                      | a confirmar con María |
| Apellido y nombre                     | texto                                                     | ya viene del alta del paciente; editable solo por `updatePaciente` en identificación | sí (del alta)         |
| DNI                                   | texto                                                     | ya viene del alta                                                                    | sí (del alta)         |
| Fecha de nacimiento                   | fecha                                                     | edad calculada se muestra sola                                                       | a confirmar con María |
| Edad                                  | número entero 0–120 calculado; editable si falta la fecha | rango visible                                                                        | a confirmar con María |
| Domicilio                             | texto                                                     | —                                                                                    | a confirmar con María |
| Teléfono                              | teléfono                                                  | formato libre con sugerencia E.164                                                   | a confirmar con María |
| Peso                                  | número con unidad kg, 0,5–300                             | rango visible                                                                        | a confirmar con María |
| Estatura                              | número con unidad cm, 30–250                              | rango visible                                                                        | a confirmar con María |
| Ocupación                             | texto                                                     | —                                                                                    | a confirmar con María |
| Emergencia: nombre, teléfono, vínculo | texto y teléfono                                          | si se completa uno, se piden los tres                                                | PA-4B.3               |
| Motivo de consulta                    | texto multilínea                                          | largo máximo visible                                                                 | a confirmar con María |
| Tiempo de evolución                   | texto corto                                               | —                                                                                    | a confirmar con María |
| Síntomas principales                  | texto multilínea                                          | —                                                                                    | a confirmar con María |

La escala de dolor 0–10 no figura en el motivo de consulta de la plantilla: figura en exploración (paso 5) y en cada evolución; en ambos lugares es número entero de 0 a 10 con unidad «de 10» visible.

**Paso 2 — Antecedentes, medicación y alergias.** Casillas múltiples (`checkbox`) con las opciones exactas de la plantilla como catálogos cerrados más «Otros» con texto:

- Heredofamiliares: Diabetes mellitus, Hipertensión arterial, Cardiopatías, Alteraciones circulatorias, Enfermedad renal, Enfermedad tiroidea, Cáncer, Enfermedades dermatológicas, Hallux valgus, Úlceras o amputaciones, Otros, Niega antecedentes relevantes. Si «Niega antecedentes relevantes» se marca, las demás se desmarcan con aviso visible (son excluyentes por sentido clínico evidente; confirmación en PA-4B.1). Campo «Familiar y observaciones» de texto.
- Personales patológicos: Diabetes, HTA, Cardiopatía, Alteración circulatoria, Enfermedad renal, Enfermedad tiroidea, Cáncer, Enfermedad dermatológica, Enfermedad respiratoria, Hepatitis, VIH, Tuberculosis, Tratamiento anticoagulante, Quimioterapia, Alergias, Cirugías previas, Prótesis, Otros.
- Medicación habitual, Alergias conocidas, Antecedentes de heridas, úlceras o amputaciones: texto multilínea libre.

**Paso 3 — Características de los pies, por pie.** Radios excluyentes por fila y pie: tipo según longitud digital (Egipcio, Romano, Griego), arco plantar (Normal, Plano, Cavo), retropié (Neutro, Valgo, Varo); alteraciones digitales en texto libre por pie. RN-4B.10: nada arranca marcado.

**Paso 4 — Exploración podológica, por zona y por pie.** Texto multilínea por cada una de las seis zonas de la plantilla (cara plantar, cara dorsal, talón y bordes, dedos y espacios interdigitales, uñas, otras observaciones) y por pie, con la instrucción de la plantilla visible: «Describir: lesión o alteración, pie, cara o región, localización exacta, tamaño, aspecto, dolor y signos asociados.» Cada zona ofrece «Ubicar en el mapa» (ver 7.4).

**Paso 5 — Exploración cutánea vascular y neurológica, por pie.** Coloración y temperatura en texto corto; pulso pedio y pulso tibial posterior con radios Presente/Disminuido/Ausente; llenado capilar Normal/Retardado; edema Ausente/Leve/Moderado/Severo; sensibilidad superficial Conservada/Disminuida/Ausente; monofilamento Conservado/Alterado/No realizado; dolor con localización (texto corto) e intensidad (número entero 0–10 con validación de rango visible); piel en texto corto.

**Paso 6 — Evaluación ungueal, por dedo y por pie.** Grilla de 10 celdas de texto corto con nombres accesibles «Dedo 1 (hallux), pie derecho», etc. Las referencias de la plantilla se muestran como sugerencias junto a la grilla y como opciones insertables en la celda enfocada, sin cerrar el texto libre.

**Paso 7 — Localización detallada de lesiones.** Tabla editable de filas ilimitadas (la plantilla imprime 5 filas como referencia): lesión o alteración, pie (radio izquierdo/derecho), cara o región (selector con las zonas de la plantilla y «Otra»), localización exacta, características. Acción «Agregar fila» y «Quitar fila» solo en filas aún no guardadas.

**Paso 8 — Tratamiento inicial.** Los 16 procedimientos de la plantilla como casillas por pie (antisepsia inicial, onicotomía, limpieza de surcos, fresado ungueal, deslaminación de hiperqueratosis, enucleación de heloma, tratamiento conservador de onicocriptosis, ortonixia, curación, descarga o protección, órtesis, hidratación, antisepsia final, educación y recomendaciones, derivación, fotografía clínica autorizada, otro, próximo control). «Fotografía clínica autorizada» es una marca de procedimiento de la plantilla y **no** sustituye la autorización del consentimiento: si se marca sin consentimiento de fotografías firmado, se muestra una advertencia visible. Descripción del procedimiento, impresión podológica y conducta, indicaciones domiciliarias: texto multilínea. Derivación: radios exactos de la plantilla con «Otra» y texto, motivo y fecha de próximo control. Constancia de atención con el texto citado de la plantilla y firma del paciente y del profesional (ver sección 7.5).

**Paso 9 — Seguimiento.** Explica que las evoluciones se cargan después de cada consulta y enlaza a la lista.

**Paso 10 — Consentimiento informado.** Ver sección 7.5.

### 7.3 Navegación y progreso

- Lista de pasos como `<ol>` visible con nombre de cada paso, estado («completo», «actual», «pendiente») en texto y `aria-current="step"` en el actual. No es solo una barra.
- «Siguiente paso» valida y guarda el paso; «Paso anterior» no pierde lo escrito; «Guardar y seguir después» guarda y vuelve al detalle.
- Se puede saltar a cualquier paso ya visitado desde la lista; los pasos nunca visitados se alcanzan en orden.
- El resumen final lista cada sección con sus valores y los campos vacíos, y exige «Confirmar evaluación» para pasar a `confirmada`.

### 7.4 Vinculación con el mapa 3D del anexo A

Cada zona de exploración de la plantilla se mapea a códigos de `catalogo_zonas` con lateralidad `izquierda` o `derecha`:

| Zona de exploración de la plantilla | Códigos de `catalogo_zonas` (por pie)                                                     |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Cara plantar                        | `PIE-CABEZA-MT-1` … `PIE-CABEZA-MT-5`, `PIE-ARCO`, `PIE-TALON` (vista plantar)            |
| Cara dorsal                         | `PIE-ANTEPIE-DORSAL`, `PIE-MEDIOPIE-DORSAL`, `PIE-RETROPIE-DORSAL` («Retropié y tobillo») |
| Talón y bordes                      | `PIE-TALON`, `PIE-BORDE-MEDIAL`, `PIE-BORDE-LATERAL`                                      |
| Dedos y espacios interdigitales     | `PIE-DEDO-1` … `PIE-DEDO-5`, `PIE-ESPACIO-1` … `PIE-ESPACIO-4`                            |
| Uñas                                | `PIE-UNA-1` … `PIE-UNA-5`                                                                 |
| Otras observaciones                 | sin equivalente: zona libre; si es tobillo, ver PA-4A.12                                  |

Flujo de vinculación: el hallazgo escrito en el paso 4 o la fila del paso 7 ofrece «Ubicar en el mapa», que abre el `MapaCorporal3D` del anexo A filtrado al pie correspondiente y a las zonas de esa fila de la tabla; el profesional elige la zona, elige el código CIE-10 en el selector y confirma «Registrar afección». Solo entonces se crea la afección con `createAfeccion` y el hallazgo del formulario muestra la referencia (zona, código, severidad). **Nunca** se crean afecciones automáticamente por el texto escrito, ni sin código CIE-10 elegido por el profesional.

Si una zona que la plantilla nombra no tiene código en el catálogo (por ejemplo, tobillo como zona separada), se marca «sin equivalente» en esta tabla y queda como pregunta abierta (PA-4B.7, en continuidad con PA-4A.12).

### 7.5 Consentimiento informado y firma

Textos citados de la plantilla, que la pantalla muestra completos antes de firmar:

- Información recibida: «Declaro que recibí información clara, comprensible y suficiente sobre el procedimiento podológico propuesto, su finalidad, la forma en que se realizará, los cuidados necesarios y el tiempo aproximado de atención. Se me informaron los beneficios esperados, las alternativas posibles y las molestias o riesgos que pueden presentarse, como sensibilidad o dolor, enrojecimiento, inflamación, sangrado y riesgo de infección. Comprendo que los resultados varían según cada persona y que pueden requerirse varias sesiones o una derivación médica. Tuve la posibilidad de realizar preguntas y recibí respuestas comprensibles. Informé mis antecedentes de salud, alergias, medicación y tratamientos actuales. Comprendo que puedo retirar mi consentimiento antes o durante el procedimiento.»
- Autorización de fotografías: «Autorizo / No autorizo la toma de fotografías de los pies para incorporarlas a la historia clínica y realizar el seguimiento. Esta autorización no incluye su publicación o difusión.» — como casilla separada del consentimiento del procedimiento, con ambas opciones explícitas (marcar «No autorizo» también es una respuesta registrada).
- Aceptación: «Luego de comprender la información brindada, acepto voluntariamente la realización del procedimiento señalado. En caso de firmar como tutor o responsable legal, declaro contar con facultades para autorizar la atención.»

Procedimientos autorizados, casillas exactas: onicotomía, fresado ungueal, tratamiento conservador de onicocriptosis, ortonixia, eliminación de hiperqueratosis o callosidades, enucleación de heloma, curación, órtesis o descarga, otro (con texto).

Firma:

- Captura en pantalla con `canvas` táctil y de mouse, accesible: el área de firma es un control con nombre «Área de firma», instrucciones visibles y la **alternativa no gráfica** de «Firmar con aclaración y confirmación explícita» (escribe su nombre completo y confirma en un diálogo que esa escritura vale como firma) o «Firma en papel escaneada» cargada como documento de la historia. Ninguna de las tres vías define validez legal: eso es PA-4B.2.
- Firman el paciente **o** el tutor/responsable legal (con nombre, DNI y vínculo) y el profesional. Fecha y hora las pone el servidor, no el cliente.
- Después de firmar, el consentimiento es inalterable: las correcciones son entradas nuevas según el append-only de la etapa 4.
- Revocación: la persona puede retirar el consentimiento o la autorización de fotografías; la interfaz registra la revocación como entrada nueva con fecha, hora y alcance («consentimiento», «fotografías» o ambos). Qué efecto clínico y de datos tiene (uso de fotografías ya tomadas, atención en curso) no lo decide la interfaz: PA-4B.5.
- Marco normativo citado, sin inventar validez legal: Ley 26.529 (derechos del paciente, consentimiento informado) y Ley 25.326 (protección de datos personales, datos sensibles de salud). La validez de la firma electrónica en pantalla para este caso es pregunta abierta (PA-4B.2).

### 7.6 Exportación a impresión/PDF fiel a la plantilla

- Hoja A4 vertical con `@page` y saltos por sección: página 1 (evaluación inicial, antecedentes, características de los pies), página 2 (exploración), página 3 (tratamiento inicial y constancia), páginas de seguimiento con siete bloques de consulta por página idénticos a los de las páginas 4 y 5 de la plantilla, y página de consentimiento como la página 7.
- Mismas secciones, campos y orden de la plantilla; las casillas se imprimen marcadas o vacías; los textos se imprimen completos.
- La página 6 en blanco de la plantilla: tratamiento pendiente según PA-4B.9 (por defecto, no se imprime una página vacía).
- Crédito «Historia clínica podológica • María C. Pardo • Página N» en el pie de cada página, solo donde la plantilla lo imprime (las 7 páginas); el nombre de la autora aparece únicamente como crédito de autoría de la plantilla.
- El documento impreso contiene datos de un solo paciente: la vista de impresión nunca lista ni adjunta datos de otras historias.
- Marca de agua opcional «Copia»: pendiente según PA-4B.10.
- En la impresión no aparecen botones, ni navegación, ni estados de interfaz.

## 8. Experiencia de uso

La pantalla clínica es calma y rápida de leer durante la atención, igual que en la etapa 4: sin estética lúdica, texto claro, acciones grandes, un paso a la vez. El diseño lado a lado por pie respeta el orden de columnas de la plantilla: **«Pie izquierdo» primero (columna izquierda) y «Pie derecho» después (columna derecha)**, que es el orden en que la plantilla encabeza sus tablas. En mobile las pestañas por pie mantienen ese orden (izquierdo primero) y la acción «Copiar del otro pie» es visible junto al encabezado del paso, nunca automática.

El wizard está pensado para usar durante la consulta en tablet o celular: controles de 48 px o más, casillas grandes, textos de 18 px o más según el sistema de diseño de la etapa 0. El resumen antes de confirmar evita confirmar una evaluación incompleta por accidente. La impresión se abre en vista separada para no mezclar papel con interfaz.

## 9. Seguridad y privacidad

Aplican la Ley 26.529 (confidencialidad e integridad de la historia clínica) y la Ley 25.326 (datos sensibles de salud), como en la etapa 4, más lo específico de este anexo:

- las firmas y el consentimiento son datos de salud con la misma protección que el resto de la historia;
- la captura de firma no se guarda en el navegador: el trazo se envía una sola vez al servidor y se descarta de memoria;
- sin analítica de uso ni herramientas de error con datos clínicos en estas pantallas;
- la vista de impresión es privada, `no-store`, y se cierra sin dejar la hoja en historiales compartidos;
- el acceso de lectura a evaluación, evoluciones y consentimiento es auditado en el backend igual que el resto de la historia;
- la revocación de consentimiento se trata como dato clínico más, no como una operación administrativa visible para otros roles.

Requisitos no funcionales asociados a estas pantallas:

- **Accesibilidad WCAG 2.2 AA** en todo el wizard: foco visible de 3 px, objetivos de al menos 24 × 24 px, errores con texto y no solo color, resumen de errores con foco, `aria-current="step"` en la lista de pasos, nombres accesibles por pie y por dedo en todas las grillas, y la firma en pantalla con alternativa no gráfica (7.5).
- **Responsive** en mobile (360 px), tablet (821 px) y escritorio (1440 px), mobile-first, texto de 18 px o más y controles de 48 px o más según la etapa 0; sin desplazamiento horizontal en ningún paso; la grilla ungueal compacta usa encabezados de columna repetidos en voz por el lector de pantalla.
- **Estados** de carga, vacío, error, sin permiso y guardado en cada pantalla, según la sección 6.
- **Autoguardado y borrador:** no hay autoguardado local; el borrador se guarda en el servidor por paso (RN-4B.4, decisión propuesta pendiente de PA-4B.11) y lo no enviado queda solo en memoria de la pantalla.
- **Rendimiento:** formularios sin dependencias pesadas; el mapa 3D del anexo A se carga solo cuando se abre «Ubicar en el mapa» y sigue el presupuesto del anexo A.
- **SEO no aplica:** zona privada, `noindex`, sin sitemap.

## 10. Contrato: entidades y endpoints que consume el frontend

**No existe todavía** la spec del backend de este anexo. Todo lo siguiente es **propuesto; a alinear con la spec del backend**. Reusa lo ya propuesto en la etapa 4 (`listHistorias`, `getHistoria`, `createEntrada`) y en el anexo A (`createAfeccion`, `listCatalogoZonas`, `listCatalogoCodigos`).

Entidades propuestas:

- `EvaluacionPodologica { id, historiaId, estado: 'borrador'|'confirmada', pasoActual, secciones: { evaluacionInicial, antecedentes, medicacionYAlergias, caracteristicasPies: PorPie<...>, exploracionPodologica: PorPie<PorZona<texto>>, exploracionVascularNeurologica: PorPie<...>, evaluacionUngueal: PorPie<PorDedo<texto>>, lesiones: Lesion[], tratamiento: { procedimientos: PorPie<Procedimiento[]>, descripcion, impresionYConducta, indicacionesDomiciliarias, derivacion, proximoControl }, }, confirmadaEn, creadaEn, actualizadaEn }` con `PorPie<T> = { izquierdo: T, derecho: T }`.
- `EvolucionPodologica { id, fecha, evolucion, dolorLocalizacion, dolorIntensidad, hallazgosPieIzquierdo, hallazgosPieDerecho, tratamiento, indicaciones, derivacion, proximoControl, observaciones, corrigeEvolucionId? }`.
- `ConsentimientoPodologico { id, historiaId, procedimientosAutorizados[], autorizaFotografias: bool, firmanteTipo: 'paciente'|'tutor', tutor?: { nombre, dni, vinculo }, firmaPaciente: FirmaRef, firmaProfesional: FirmaRef, firmadoEn, revocadoEn?, revocacionAlcance? }`.
- `FirmaRef { tipo: 'trazo'|'aclaracion'|'papel', aclaracion, documentoId? }` — sin imagen de firma en respuestas de listado.

Endpoints propuestos (todos bajo `/v1`, errores problem+json con los códigos ya usados):

| Operación                        | Endpoint                                                                                                                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `createEvaluacionPodologica`     | `POST /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas`                                                                           |
| `getEvaluacionPodologica`        | `GET /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}`                                                             |
| `updateEvaluacionPodologica`     | `PATCH /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}` (solo en `borrador`; `409 EVALUACION_CONFIRMADA` después) |
| `confirmarEvaluacionPodologica`  | `POST /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}/confirmar`                                                  |
| `createEvolucionPodologica`      | `POST /v1/historias-clinicas/{historiaId}/evaluaciones-podologicas/{evaluacionId}/evoluciones`                                                |
| `createConsentimiento`           | `POST /v1/historias-clinicas/{historiaId}/consentimientos`                                                                                    |
| `createRevocacionConsentimiento` | `POST /v1/historias-clinicas/{historiaId}/consentimientos/{consentimientoId}/revocacion`                                                      |
| Vinculación con el mapa          | `createAfeccion` del anexo A, sin cambios; el hallazgo guarda la referencia `afeccionId`                                                      |

## 11. Tests

- e2e por historia de usuario de la sección 4, con la API simulada alineada a los contratos propuestos.
- axe en el wizard (varios pasos), seguimiento, consentimiento y vista de impresión.
- Visual en 360 px, 821 px y 1440 px del diseño lado a lado y de la grilla ungueal.
- Unitarios de validación de dolor 0–10, exclusividad de «Niega antecedentes relevantes», copia entre pies solo con confirmación y numeración de pasos.
- Verificación explícita de que HTML, URLs y errores no contienen datos clínicos ficticios ni de otros pacientes, y de que la impresión contiene un solo paciente.
- Test de impresión: `@page` A4 presente, orden de secciones, crédito de la plantilla en el pie.

## 12. Dependencias

Depende de la etapa 0 (sistema de diseño, tokens, estados), de la etapa 4 implementada o especificada (historia, append-only, privacidad), del anexo A (mapa 3D, catálogo de zonas, `createAfeccion`) y de que el backend publique la spec equivalente con los endpoints de la sección 10. La fuente clínica es la plantilla transcrita; cualquier cambio clínico de contenido lo decide María, no la interfaz.

## 13. Riesgos y mitigaciones

| Riesgo                                         | Mitigación                                                                    |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| El backend no publica las entidades propuestas | Mocks alineados a esta spec y alineación en cuanto exista la spec del backend |
| Obligatoriedad de campos inventada             | Todo «a confirmar con María»; el guardado parcial no bloquea                  |
| Pérdida de datos clínicos por error de red     | Guardado por paso, valores en memoria, reintento sin reescribir               |
| Firma en pantalla sin validez legal definida   | No afirmar validez; PA-4B.2; alternativa de papel escaneado                   |
| Sobreexposición en la vista de impresión       | Un solo paciente por documento, `no-store`, acceso auditado                   |
| La plantilla cambia                            | La trazabilidad de la sección 14 permite actualizar campo por campo           |

## 14. Tabla de trazabilidad de la plantilla y preguntas abiertas

Cada campo de la transcripción → paso/pantalla de esta spec y entidad.campo propuesto del backend. «Sin equivalente todavía» donde falte definición.

| Página | Sección                  | Campo u opción de la plantilla                                                                                                                       | Pantalla/paso                                                                                                         | Entidad.campo (propuesto)                                       |
| ------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1      | Encabezado               | Fecha                                                                                                                                                | Paso 1                                                                                                                | `evaluacionInicial.fecha`                                       |
| 1      | Encabezado               | N.º de historia                                                                                                                                      | Paso 1                                                                                                                | `evaluacionInicial.numeroHistoria` (PA-4B.12)                   |
| 1      | Encabezado               | Apellido y nombre                                                                                                                                    | Paso 1 (del alta)                                                                                                     | `paciente.nombreCompleto`                                       |
| 1      | Encabezado               | DNI                                                                                                                                                  | Paso 1 (del alta)                                                                                                     | `paciente.documentoNumero`                                      |
| 1      | Encabezado               | Fecha de nacimiento                                                                                                                                  | Paso 1                                                                                                                | `evaluacionInicial.fechaNacimiento`                             |
| 1      | Encabezado               | Edad                                                                                                                                                 | Paso 1 (calculada)                                                                                                    | derivada; sin equivalente persistido                            |
| 1      | Encabezado               | Domicilio                                                                                                                                            | Paso 1                                                                                                                | `evaluacionInicial.domicilio`                                   |
| 1      | Encabezado               | Teléfono                                                                                                                                             | Paso 1                                                                                                                | `paciente.telefono`                                             |
| 1      | Encabezado               | Peso (kg)                                                                                                                                            | Paso 1                                                                                                                | `evaluacionInicial.pesoKg`                                      |
| 1      | Encabezado               | Estatura (cm)                                                                                                                                        | Paso 1                                                                                                                | `evaluacionInicial.estaturaCm`                                  |
| 1      | Encabezado               | Ocupación                                                                                                                                            | Paso 1                                                                                                                | `evaluacionInicial.ocupacion`                                   |
| 1      | Emergencia               | Nombre                                                                                                                                               | Paso 1                                                                                                                | `evaluacionInicial.emergenciaNombre`                            |
| 1      | Emergencia               | Teléfono                                                                                                                                             | Paso 1                                                                                                                | `evaluacionInicial.emergenciaTelefono`                          |
| 1      | Emergencia               | Vínculo                                                                                                                                              | Paso 1                                                                                                                | `evaluacionInicial.emergenciaVinculo`                           |
| 1      | Motivo de consulta       | Motivo de consulta                                                                                                                                   | Paso 1                                                                                                                | `evaluacionInicial.motivoConsulta`                              |
| 1      | Motivo de consulta       | Tiempo de evolución                                                                                                                                  | Paso 1                                                                                                                | `evaluacionInicial.tiempoEvolucion`                             |
| 1      | Motivo de consulta       | Síntomas principales                                                                                                                                 | Paso 1                                                                                                                | `evaluacionInicial.sintomasPrincipales`                         |
| 1      | Ant. heredofamiliares    | Diabetes mellitus                                                                                                                                    | Paso 2 casilla                                                                                                        | `antecedentes.heredofamiliares[]` valor `diabetes-mellitus`     |
| 1      | Ant. heredofamiliares    | Hipertensión arterial                                                                                                                                | Paso 2 casilla                                                                                                        | `…heredofamiliares[]` valor `hipertension-arterial`             |
| 1      | Ant. heredofamiliares    | Cardiopatías                                                                                                                                         | Paso 2 casilla                                                                                                        | valor `cardiopatias`                                            |
| 1      | Ant. heredofamiliares    | Alteraciones circulatorias                                                                                                                           | Paso 2 casilla                                                                                                        | valor `alteraciones-circulatorias`                              |
| 1      | Ant. heredofamiliares    | Enfermedad renal                                                                                                                                     | Paso 2 casilla                                                                                                        | valor `enfermedad-renal`                                        |
| 1      | Ant. heredofamiliares    | Enfermedad tiroidea                                                                                                                                  | Paso 2 casilla                                                                                                        | valor `enfermedad-tiroidea`                                     |
| 1      | Ant. heredofamiliares    | Cáncer                                                                                                                                               | Paso 2 casilla                                                                                                        | valor `cancer`                                                  |
| 1      | Ant. heredofamiliares    | Enfermedades dermatológicas                                                                                                                          | Paso 2 casilla                                                                                                        | valor `enfermedades-dermatologicas`                             |
| 1      | Ant. heredofamiliares    | Hallux valgus                                                                                                                                        | Paso 2 casilla                                                                                                        | valor `hallux-valgus`                                           |
| 1      | Ant. heredofamiliares    | Úlceras o amputaciones                                                                                                                               | Paso 2 casilla                                                                                                        | valor `ulceras-o-amputaciones`                                  |
| 1      | Ant. heredofamiliares    | Otros                                                                                                                                                | Paso 2 casilla + texto                                                                                                | valor `otros` + `heredofamiliaresOtros`                         |
| 1      | Ant. heredofamiliares    | Niega antecedentes relevantes                                                                                                                        | Paso 2 casilla excluyente                                                                                             | valor `niega`                                                   |
| 1      | Ant. heredofamiliares    | Familiar y observaciones                                                                                                                             | Paso 2 texto                                                                                                          | `antecedentes.heredofamiliaresObservaciones`                    |
| 1      | Ant. personales          | Diabetes                                                                                                                                             | Paso 2 casilla                                                                                                        | `antecedentes.personales[]` valor `diabetes`                    |
| 1      | Ant. personales          | HTA                                                                                                                                                  | Paso 2 casilla                                                                                                        | valor `hta`                                                     |
| 1      | Ant. personales          | Cardiopatía                                                                                                                                          | Paso 2 casilla                                                                                                        | valor `cardiopatia`                                             |
| 1      | Ant. personales          | Alteración circulatoria                                                                                                                              | Paso 2 casilla                                                                                                        | valor `alteracion-circulatoria`                                 |
| 1      | Ant. personales          | Enfermedad renal                                                                                                                                     | Paso 2 casilla                                                                                                        | valor `enfermedad-renal`                                        |
| 1      | Ant. personales          | Enfermedad tiroidea                                                                                                                                  | Paso 2 casilla                                                                                                        | valor `enfermedad-tiroidea`                                     |
| 1      | Ant. personales          | Cáncer                                                                                                                                               | Paso 2 casilla                                                                                                        | valor `cancer`                                                  |
| 1      | Ant. personales          | Enfermedad dermatológica                                                                                                                             | Paso 2 casilla                                                                                                        | valor `enfermedad-dermatologica`                                |
| 1      | Ant. personales          | Enfermedad respiratoria                                                                                                                              | Paso 2 casilla                                                                                                        | valor `enfermedad-respiratoria`                                 |
| 1      | Ant. personales          | Hepatitis                                                                                                                                            | Paso 2 casilla                                                                                                        | valor `hepatitis`                                               |
| 1      | Ant. personales          | VIH                                                                                                                                                  | Paso 2 casilla                                                                                                        | valor `vih`                                                     |
| 1      | Ant. personales          | Tuberculosis                                                                                                                                         | Paso 2 casilla                                                                                                        | valor `tuberculosis`                                            |
| 1      | Ant. personales          | Tratamiento anticoagulante                                                                                                                           | Paso 2 casilla                                                                                                        | valor `tratamiento-anticoagulante`                              |
| 1      | Ant. personales          | Quimioterapia                                                                                                                                        | Paso 2 casilla                                                                                                        | valor `quimioterapia`                                           |
| 1      | Ant. personales          | Alergias                                                                                                                                             | Paso 2 casilla                                                                                                        | valor `alergias`                                                |
| 1      | Ant. personales          | Cirugías previas                                                                                                                                     | Paso 2 casilla                                                                                                        | valor `cirugias-previas`                                        |
| 1      | Ant. personales          | Prótesis                                                                                                                                             | Paso 2 casilla                                                                                                        | valor `protesis`                                                |
| 1      | Ant. personales          | Otros                                                                                                                                                | Paso 2 casilla + texto                                                                                                | valor `otros` + `personalesOtros`                               |
| 1      | Medicación               | Medicación habitual                                                                                                                                  | Paso 2 texto                                                                                                          | `medicacionAlergias.medicacionHabitual`                         |
| 1      | Alergias                 | Alergias conocidas                                                                                                                                   | Paso 2 texto                                                                                                          | `medicacionAlergias.alergiasConocidas`                          |
| 1      | Heridas                  | Antecedentes de heridas, úlceras o amputaciones                                                                                                      | Paso 2 texto                                                                                                          | `medicacionAlergias.antecedentesHeridas`                        |
| 1      | Características          | Tipo según longitud digital: Egipcio/Romano/Griego                                                                                                   | Paso 3 radios por pie                                                                                                 | `caracteristicasPies.<pie>.tipoDigital`                         |
| 1      | Características          | Arco plantar: Normal/Plano/Cavo                                                                                                                      | Paso 3 radios por pie                                                                                                 | `caracteristicasPies.<pie>.arcoPlantar`                         |
| 1      | Características          | Retropié: Neutro/Valgo/Varo                                                                                                                          | Paso 3 radios por pie                                                                                                 | `caracteristicasPies.<pie>.retropie`                            |
| 1      | Características          | Alteraciones digitales                                                                                                                               | Paso 3 texto por pie                                                                                                  | `caracteristicasPies.<pie>.alteracionesDigitales`               |
| 2      | Exploración              | Cara plantar                                                                                                                                         | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.caraPlantar`                       |
| 2      | Exploración              | Cara dorsal                                                                                                                                          | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.caraDorsal`                        |
| 2      | Exploración              | Talón y bordes                                                                                                                                       | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.talonYBordes`                      |
| 2      | Exploración              | Dedos y espacios interdigitales                                                                                                                      | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.dedosYEspacios`                    |
| 2      | Exploración              | Uñas                                                                                                                                                 | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.unas`                              |
| 2      | Exploración              | Otras observaciones                                                                                                                                  | Paso 4 texto por pie                                                                                                  | `exploracionPodologica.<pie>.otrasObservaciones`                |
| 2      | Vascular/neurológica     | Coloración                                                                                                                                           | Paso 5 texto por pie                                                                                                  | `exploracionVascular.<pie>.coloracion`                          |
| 2      | Vascular/neurológica     | Temperatura                                                                                                                                          | Paso 5 texto por pie                                                                                                  | `exploracionVascular.<pie>.temperatura`                         |
| 2      | Vascular/neurológica     | Pulso pedio: Presente/Disminuido/Ausente                                                                                                             | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.pulsoPedio`                          |
| 2      | Vascular/neurológica     | Pulso tibial posterior: Presente/Disminuido/Ausente                                                                                                  | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.pulsoTibialPosterior`                |
| 2      | Vascular/neurológica     | Llenado capilar: Normal/Retardado                                                                                                                    | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.llenadoCapilar`                      |
| 2      | Vascular/neurológica     | Edema: Ausente/Leve/Moderado/Severo                                                                                                                  | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.edema`                               |
| 2      | Vascular/neurológica     | Sensibilidad superficial: Conservada/Disminuida/Ausente                                                                                              | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.sensibilidadSuperficial`             |
| 2      | Vascular/neurológica     | Monofilamento: Conservado/Alterado/No realizado                                                                                                      | Paso 5 radios por pie                                                                                                 | `exploracionVascular.<pie>.monofilamento`                       |
| 2      | Vascular/neurológica     | Dolor — localización                                                                                                                                 | Paso 5 texto por pie                                                                                                  | `exploracionVascular.<pie>.dolorLocalizacion`                   |
| 2      | Vascular/neurológica     | Dolor — intensidad /10                                                                                                                               | Paso 5 número 0–10 por pie                                                                                            | `exploracionVascular.<pie>.dolorIntensidad`                     |
| 2      | Vascular/neurológica     | Piel                                                                                                                                                 | Paso 5 texto por pie                                                                                                  | `exploracionVascular.<pie>.piel`                                |
| 2      | Evaluación ungueal       | Dedo 1 (hallux) a 5, pie izquierdo                                                                                                                   | Paso 6 grilla                                                                                                         | `evaluacionUngueal.izquierdo.dedo1` … `dedo5`                   |
| 2      | Evaluación ungueal       | Dedo 1 (hallux) a 5, pie derecho                                                                                                                     | Paso 6 grilla                                                                                                         | `evaluacionUngueal.derecho.dedo1` … `dedo5`                     |
| 2      | Evaluación ungueal       | Referencias sugeridas (engrosamiento, cambio de color, fragilidad, deformación, onicocriptosis, desprendimiento, hematoma, sospecha de onicomicosis) | Paso 6 sugerencias visibles                                                                                           | sin equivalente persistido (ayuda de entrada)                   |
| 2      | Localización de lesiones | Lesión o alteración                                                                                                                                  | Paso 7 columna                                                                                                        | `lesiones[].lesion`                                             |
| 2      | Localización de lesiones | Pie                                                                                                                                                  | Paso 7 columna                                                                                                        | `lesiones[].pie` (`izquierdo`/`derecho`)                        |
| 2      | Localización de lesiones | Cara o región                                                                                                                                        | Paso 7 columna                                                                                                        | `lesiones[].caraORegion`                                        |
| 2      | Localización de lesiones | Localización exacta                                                                                                                                  | Paso 7 columna                                                                                                        | `lesiones[].localizacionExacta`                                 |
| 2      | Localización de lesiones | Características                                                                                                                                      | Paso 7 columna                                                                                                        | `lesiones[].caracteristicas`                                    |
| 3      | Procedimientos           | Antisepsia inicial                                                                                                                                   | Paso 8 casilla por pie                                                                                                | `tratamiento.procedimientos.<pie>[]` valor `antisepsia-inicial` |
| 3      | Procedimientos           | Onicotomía                                                                                                                                           | Paso 8 casilla por pie                                                                                                | valor `onicotomia`                                              |
| 3      | Procedimientos           | Limpieza de surcos                                                                                                                                   | Paso 8 casilla por pie                                                                                                | valor `limpieza-de-surcos`                                      |
| 3      | Procedimientos           | Fresado ungueal                                                                                                                                      | Paso 8 casilla por pie                                                                                                | valor `fresado-ungueal`                                         |
| 3      | Procedimientos           | Deslaminación de hiperqueratosis                                                                                                                     | Paso 8 casilla por pie                                                                                                | valor `deslaminacion-hiperqueratosis`                           |
| 3      | Procedimientos           | Enucleación de heloma                                                                                                                                | Paso 8 casilla por pie                                                                                                | valor `enucleacion-heloma`                                      |
| 3      | Procedimientos           | Tratamiento conservador de onicocriptosis                                                                                                            | Paso 8 casilla por pie                                                                                                | valor `tratamiento-onicocriptosis`                              |
| 3      | Procedimientos           | Ortonixia                                                                                                                                            | Paso 8 casilla por pie                                                                                                | valor `ortonixia`                                               |
| 3      | Procedimientos           | Curación                                                                                                                                             | Paso 8 casilla por pie                                                                                                | valor `curacion`                                                |
| 3      | Procedimientos           | Descarga o protección                                                                                                                                | Paso 8 casilla por pie                                                                                                | valor `descarga-o-proteccion`                                   |
| 3      | Procedimientos           | Órtesis                                                                                                                                              | Paso 8 casilla por pie                                                                                                | valor `ortesis`                                                 |
| 3      | Procedimientos           | Hidratación                                                                                                                                          | Paso 8 casilla por pie                                                                                                | valor `hidratacion`                                             |
| 3      | Procedimientos           | Antisepsia final                                                                                                                                     | Paso 8 casilla por pie                                                                                                | valor `antisepsia-final`                                        |
| 3      | Procedimientos           | Educación y recomendaciones                                                                                                                          | Paso 8 casilla por pie                                                                                                | valor `educacion-y-recomendaciones`                             |
| 3      | Procedimientos           | Derivación (como procedimiento)                                                                                                                      | Paso 8 casilla por pie                                                                                                | valor `derivacion`                                              |
| 3      | Procedimientos           | Fotografía clínica autorizada                                                                                                                        | Paso 8 casilla por pie                                                                                                | valor `fotografia-clinica-autorizada`                           |
| 3      | Procedimientos           | Otro                                                                                                                                                 | Paso 8 casilla por pie + texto                                                                                        | valor `otro` + `tratamiento.otroDescripcion`                    |
| 3      | Procedimientos           | Próximo control                                                                                                                                      | Paso 8 casilla por pie y fecha                                                                                        | valor `proximo-control` + `tratamiento.proximoControl`          |
| 3      | Tratamiento              | Descripción del procedimiento                                                                                                                        | Paso 8 texto                                                                                                          | `tratamiento.descripcion`                                       |
| 3      | Tratamiento              | Impresión podológica y conducta                                                                                                                      | Paso 8 texto                                                                                                          | `tratamiento.impresionYConducta`                                |
| 3      | Tratamiento              | Indicaciones domiciliarias                                                                                                                           | Paso 8 texto                                                                                                          | `tratamiento.indicacionesDomiciliarias`                         |
| 3      | Derivación               | No requiere / Dermatología / Diabetología / Cirugía vascular / Traumatología / Clínica médica / Otra                                                 | Paso 8 radios                                                                                                         | `tratamiento.derivacion.destino`                                |
| 3      | Derivación               | Otra: texto                                                                                                                                          | Paso 8 texto                                                                                                          | `tratamiento.derivacion.otraDescripcion`                        |
| 3      | Derivación               | Motivo                                                                                                                                               | Paso 8 texto                                                                                                          | `tratamiento.derivacion.motivo`                                 |
| 3      | Derivación               | Próximo control (fecha)                                                                                                                              | Paso 8 fecha                                                                                                          | `tratamiento.proximoControl`                                    |
| 3      | Constancia               | Texto declarativo de constancia                                                                                                                      | Paso 8 visible antes de firmar                                                                                        | sin equivalente persistido (texto fijo de plantilla)            |
| 3      | Constancia               | Firma y aclaración del paciente                                                                                                                      | Paso 8 firma                                                                                                          | `tratamiento.constancia.firmaPaciente` (`FirmaRef`)             |
| 3      | Constancia               | Firma y sello profesional                                                                                                                            | Paso 8 firma                                                                                                          | `tratamiento.constancia.firmaProfesional`                       |
| 3      | Constancia               | Fecha                                                                                                                                                | Paso 8 automática                                                                                                     | `tratamiento.constancia.fecha` (servidor)                       |
| 3      | Constancia               | «María C. Pardo MP 34» preimpreso                                                                                                                    | No se copia: es de la plantilla personal de la autora; el profesional logueado firma con su propia aclaración y sello | sin equivalente; PA-4B.13                                       |
| 4 y 5  | Seguimiento              | Consulta — fecha                                                                                                                                     | Paso 9 / evolución                                                                                                    | `EvolucionPodologica.fecha`                                     |
| 4 y 5  | Seguimiento              | Evolución                                                                                                                                            | Evolución texto                                                                                                       | `EvolucionPodologica.evolucion`                                 |
| 4 y 5  | Seguimiento              | Dolor — localización e intensidad /10                                                                                                                | Evolución                                                                                                             | `…dolorLocalizacion`, `…dolorIntensidad`                        |
| 4 y 5  | Seguimiento              | Hallazgos PI                                                                                                                                         | Evolución                                                                                                             | `…hallazgosPieIzquierdo`                                        |
| 4 y 5  | Seguimiento              | Hallazgos PD                                                                                                                                         | Evolución                                                                                                             | `…hallazgosPieDerecho`                                          |
| 4 y 5  | Seguimiento              | Tratamiento                                                                                                                                          | Evolución                                                                                                             | `…tratamiento`                                                  |
| 4 y 5  | Seguimiento              | Indicaciones                                                                                                                                         | Evolución                                                                                                             | `…indicaciones`                                                 |
| 4 y 5  | Seguimiento              | Derivación                                                                                                                                           | Evolución                                                                                                             | `…derivacion`                                                   |
| 4 y 5  | Seguimiento              | Próximo control                                                                                                                                      | Evolución fecha                                                                                                       | `…proximoControl`                                               |
| 4 y 5  | Seguimiento              | Observaciones                                                                                                                                        | Evolución                                                                                                             | `…observaciones`                                                |
| 4 y 5  | Seguimiento              | Bloques impresos ×14 (7 por página)                                                                                                                  | Solo referencia de impresión; la lista en pantalla es ilimitada                                                       | sin equivalente (layout de impresión)                           |
| 6      | En blanco                | Página sin contenido                                                                                                                                 | Sin equivalente en pantalla                                                                                           | PA-4B.9                                                         |
| 7      | Consentimiento           | Profesional                                                                                                                                          | Paso 10 (del usuario logueado)                                                                                        | `profesional` de la sesión                                      |
| 7      | Consentimiento           | Matrícula                                                                                                                                            | Paso 10 (del profesional)                                                                                             | `profesional.matricula`                                         |
| 7      | Consentimiento           | Paciente                                                                                                                                             | Paso 10 (de la historia)                                                                                              | `paciente.nombreCompleto`                                       |
| 7      | Consentimiento           | DNI                                                                                                                                                  | Paso 10                                                                                                               | `paciente.documentoNumero`                                      |
| 7      | Consentimiento           | Fecha                                                                                                                                                | Paso 10 automática                                                                                                    | `ConsentimientoPodologico.firmadoEn`                            |
| 7      | Consentimiento           | Tutor o responsable legal + DNI + vínculo                                                                                                            | Paso 10 condicional                                                                                                   | `consentimiento.tutor.{nombre,dni,vinculo}`                     |
| 7      | Procedimiento autorizado | Onicotomía                                                                                                                                           | Paso 10 casilla                                                                                                       | `procedimientosAutorizados[]` valor `onicotomia`                |
| 7      | Procedimiento autorizado | Fresado ungueal                                                                                                                                      | Paso 10 casilla                                                                                                       | valor `fresado-ungueal`                                         |
| 7      | Procedimiento autorizado | Tratamiento conservador de onicocriptosis                                                                                                            | Paso 10 casilla                                                                                                       | valor `tratamiento-onicocriptosis`                              |
| 7      | Procedimiento autorizado | Ortonixia                                                                                                                                            | Paso 10 casilla                                                                                                       | valor `ortonixia`                                               |
| 7      | Procedimiento autorizado | Eliminación de hiperqueratosis o callosidades                                                                                                        | Paso 10 casilla                                                                                                       | valor `eliminacion-hiperqueratosis`                             |
| 7      | Procedimiento autorizado | Enucleación de heloma                                                                                                                                | Paso 10 casilla                                                                                                       | valor `enucleacion-heloma`                                      |
| 7      | Procedimiento autorizado | Curación                                                                                                                                             | Paso 10 casilla                                                                                                       | valor `curacion`                                                |
| 7      | Procedimiento autorizado | Órtesis o descarga                                                                                                                                   | Paso 10 casilla                                                                                                       | valor `ortesis-o-descarga`                                      |
| 7      | Procedimiento autorizado | Otro + texto                                                                                                                                         | Paso 10 casilla + texto                                                                                               | valor `otro` + `procedimientoOtro`                              |
| 7      | Información recibida     | Tres párrafos declarativos                                                                                                                           | Paso 10 visible antes de firmar                                                                                       | sin equivalente persistido (texto fijo)                         |
| 7      | Fotografías              | Autorizo / No autorizo fotografías clínicas                                                                                                          | Paso 10 radios separados                                                                                              | `consentimiento.autorizaFotografias`                            |
| 7      | Aceptación               | Párrafo de aceptación                                                                                                                                | Paso 10 visible                                                                                                       | sin equivalente persistido (texto fijo)                         |
| 7      | Aceptación               | Firma del paciente o responsable + aclaración + DNI                                                                                                  | Paso 10 firma                                                                                                         | `consentimiento.firmaPaciente`                                  |
| 7      | Aceptación               | Firma y sello profesional + aclaración + fecha                                                                                                       | Paso 10 firma                                                                                                         | `consentimiento.firmaProfesional`                               |
| 7      | Observaciones            | Observaciones adicionales                                                                                                                            | Paso 10 texto                                                                                                         | `consentimiento.observaciones`                                  |

La tabla es exhaustiva respecto de la transcripción: todos los campos, casillas y opciones de las 7 páginas están contemplados o marcados como sin equivalente.

### Preguntas abiertas para María (o el Colegio)

- **PA-4B.1.** Obligatoriedad de cada campo: ¿qué campos no pueden quedar vacíos para dar por confirmada la evaluación? ¿«Niega antecedentes relevantes» es excluyente con las demás casillas heredofamiliares?
- **PA-4B.2.** Firma: ¿vale la firma trazada en pantalla, la aclaración con confirmación, la firma en papel escaneada, o se exige papel siempre? ¿Qué dice el marco de la Ley 26.529 para este caso? No se afirma validez legal sin respuesta.
- **PA-4B.3.** ¿El contacto de emergencia es obligatorio? ¿Para todos los pacientes o según criterio?
- **PA-4B.4.** Fotografías clínicas: la plantilla solo autoriza. ¿Se capturan y guardan en el sistema? ¿Por cuánto tiempo se conservan? ¿La autorización se renueva?
- **PA-4B.5.** Revocación: si el paciente retira el consentimiento o la autorización de fotografías, ¿qué pasa con la atención en curso y con las fotografías ya tomadas?
- **PA-4B.6.** ¿Quién ve la historia además del profesional tratante? ¿Presidencia o secretaría ven algo (existencia, fechas) sin contenido clínico?
- **PA-4B.7.** ¿Falta alguna zona de exploración sin código en el catálogo (tobillo como zona separada, ver PA-4A.12)? ¿Se agregan zonas a la tabla de exploración?
- **PA-4B.8.** ¿El consentimiento es por procedimiento, por tratamiento o uno general por paciente? ¿Se firma uno nuevo en cada evaluación o en cada sesión?
- **PA-4B.9.** Uso de la página 6 en blanco de la plantilla: ¿se imprime una página en blanco en el PDF para anotaciones a mano, o se omite?
- **PA-4B.10.** ¿La copia impresa o en PDF lleva marca de agua «Copia»? ¿Hay un «original» que queda solo en el sistema?
- **PA-4B.11.** ¿El borrador se guarda en el servidor (propuesta de esta spec) o el Colegio prefiere que nada quede hasta confirmar? Si fuera local, cómo se protege.
- **PA-4B.12.** El «N.º de historia»: ¿qué formato tiene? ¿Lo asigna el sistema o el profesional?
- **PA-4B.13.** La constancia de la página 3 trae preimpreso «María C. Pardo MP 34» porque es su plantilla personal: ¿el sistema imprime el nombre y la matrícula del profesional logueado? (propuesta: sí; confirmar).
- **PA-4B.14.** Menores de edad o pacientes con tutor: ¿desde qué edad firma el paciente y no el responsable? ¿Se exige siempre el vínculo documentado?
- **PA-4B.15.** Plazo de conservación de la historia clínica podológica: ¿cuántos años se conserva y qué pasa después?
- **PA-4B.16.** ¿El consentimiento informado se firma antes de la primera atención o puede firmarse después? ¿Qué pasa si el paciente se niega a firmar pero acepta la atención verbalmente?
- **PA-4B.17.** ¿La edad se corrige sola con el tiempo (se calcula de la fecha de nacimiento) o queda la que se escribió en la evaluación?

## 15. Desglose de tareas

### Diagramas

```mermaid
flowchart LR
  A[Historia sin evaluación] --> B[Iniciar evaluación podológica]
  B --> C[Paso 1: Evaluación inicial]
  C --> D[Paso 2: Antecedentes, medicación y alergias]
  D --> E[Paso 3: Características de los pies]
  E --> F[Paso 4: Exploración podológica]
  F --> G[Paso 5: Exploración vascular y neurológica]
  G --> H[Paso 6: Evaluación ungueal]
  H --> I[Paso 7: Lesiones]
  I --> J[Paso 8: Tratamiento inicial y constancia]
  J --> K[Paso 9: Seguimiento]
  K --> L[Paso 10: Consentimiento]
  L --> M[Resumen]
  M --> N[Confirmar evaluación]
  F -. Ubicar en el mapa .-> O[Mapa 3D: afección con código CIE-10]
```

```mermaid
stateDiagram-v2
  [*] --> borrador: createEvaluacionPodologica
  borrador --> borrador: updateEvaluacionPodologica por paso
  borrador --> confirmada: confirmarEvaluacionPodologica
  confirmada --> confirmada: evoluciones nuevas / correcciones como entrada nueva
  confirmada --> [*]
```

```mermaid
stateDiagram-v2
  [*] --> pendiente
  pendiente --> firmado: firman paciente o responsable y profesional
  firmado --> revocado: revocación (entrada nueva)
  firmado --> firmado: sin edición ni borrado
```

### Desglose de tareas

| Tarea   | Qué incluye                                                                                                                                        | Terminado cuando                                                     |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| T-4B.01 | Implementar `EvaluacionPodologicaWizard` con lista de pasos accesible y guardado por paso contra la API simulada.                                  | `e2e/etapa-4b/wizard.spec.ts` verde; axe sin violaciones serias.     |
| T-4B.02 | Implementar paso 1 (evaluación inicial) con todos los campos y validaciones visibles.                                                              | Test del paso verde; campos de la fila de trazabilidad presentes.    |
| T-4B.03 | Implementar paso 2 con los catálogos exactos de antecedentes y la exclusividad de «Niega».                                                         | Unitario de exclusividad y e2e del paso verdes.                      |
| T-4B.04 | Implementar `FormularioPorPie` lado a lado (fieldset/legend, orden izquierdo-derecho, pestañas en mobile, «Copiar del otro pie» con confirmación). | `lado-a-lado.spec.ts` verde en 360 px y 1440 px.                     |
| T-4B.05 | Implementar pasos 3 a 7 (características, exploración, vascular/neurológica con dolor 0–10, ungueal, lesiones).                                    | `vascular.spec.ts` y `ungueal.spec.ts` verdes.                       |
| T-4B.06 | Implementar paso 8 con los 16 procedimientos por pie, derivación exacta y advertencia de fotografía sin consentimiento.                            | `tratamiento.spec.ts` verde.                                         |
| T-4B.07 | Implementar «Ubicar en el mapa» con el anexo A, exigiendo zona, código y confirmación.                                                             | `mapa.spec.ts` verde; ningún test crea afección sin confirmar.       |
| T-4B.08 | Implementar seguimiento con evoluciones ilimitadas y corrección como evolución nueva.                                                              | `seguimiento.spec.ts` verde con más de 14 evoluciones.               |
| T-4B.09 | Implementar consentimiento con textos citados, casilla de fotografías separada, captura de firma accesible y sus dos alternativas.                 | `consentimiento.spec.ts` verde con las tres vías de firma.           |
| T-4B.10 | Implementar vista de impresión A4 fiel con `@page`, crédito de la plantilla y un solo paciente.                                                    | `impresion.spec.ts` verde; test sin datos ajenos en el HTML impreso. |
| T-4B.11 | Implementar guardado parcial, reanudación y manejo de error de red sin pérdida.                                                                    | `borrador.spec.ts` y `errores.spec.ts` verdes.                       |
| T-4B.12 | Verificar privacidad con dos sesiones y roles de panel sobre evaluación, evoluciones y consentimiento.                                             | `privacidad.spec.ts` verde sin datos clínicos en HTML/red.           |
| T-4B.13 | Actualizar la tabla de trazabilidad si María ajusta la plantilla.                                                                                  | Tabla alineada campo por campo en revisión.                          |
| T-4B.14 | Alinear endpoints y entidades con la spec del backend cuando se publique.                                                                          | Ningún endpoint marcado como «propuesto» en esta sección.            |
