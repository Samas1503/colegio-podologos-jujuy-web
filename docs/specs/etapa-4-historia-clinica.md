# Etapa 4 — Historia clínica

Estado: spec, sin implementar. Fecha: 2026-12-08.

Complemento: [anexo C — código interno de afecciones](etapa-4-anexo-c-codigo-interno-afecciones.md), simbología propia del Colegio que no reemplaza el CIE-10 y solo ven los profesionales.

Etapa resumida: [etapa resumida](../etapas/04-historia-clinica.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-4-historia-clinica.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/roadmap/etapa-4-historia-clinica.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Objetivo y alcance

Permitir que el profesional cree y consulte historias clínicas de sus pacientes, marque la zona afectada en una ficha gráfica y mantenga ese acceso restringido.

La etapa incorpora lo mínimo de forma segura. No copia Geblix entero ni define nomenclatura clínica sin los profesionales.

El mapa corporal interactivo y las afecciones codificadas se especifican en el [anexo A](etapa-4-anexo-mapa-corporal-y-afecciones.md), que amplía CA-4.2 con criterios propios `CA-4A`. La historia clínica completa —encuentros, plantillas configurables por institución, renderizador dinámico, consentimiento y firma, exportación— se especifica en el [anexo B — historia clínica configurable](etapa-4-historia-clinica-podologica.md), alineada con la interfaz común del núcleo genérico del backend.

**Núcleo genérico (2026-12-09).** El backend diseña la historia clínica como un núcleo relacional genérico (`pacientes`, `historias_clinicas`, `encuentros` con `tipo` `evaluacion_inicial`/`control`/`urgencia` y `estado` `borrador`/`cerrado`, antecedentes, alergias, medicaciones, diagnósticos CIE-10, procedimientos, derivaciones, evoluciones append-only, consentimientos, firmas y adjuntos) más plantillas versionadas. Lo especificado en esta etapa base —alta de paciente e historia, notas de consulta con zonas, corrección por entrada nueva— queda como el camino simple del mismo núcleo: las notas de consulta son evoluciones del núcleo y el registro estructurado completo es el del anexo B.

**Mapa 3D (2026-12-08).** El usuario aprobó el [prototipo 3D del mapa de afecciones](https://colegio-podologos-prototipo-mapa.netlify.app). El mapa del anexo A pasa a ser un modelo 3D interactivo con three.js. La «Ficha gráfica» de esta etapa marca zonas para una nota de consulta y usa el mismo modelo 3D, las mismas zonas del catálogo (`catalogo_zonas.codigo`) y la misma lista equivalente, sin marcadores de afecciones codificadas ni canal en vivo. Mientras la ficha gráfica no se migre, su versión SVG sigue como está especificada más abajo; la unificación se decide al implementar.

**Contrato objetivo de la etapa.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 4. La historia se lee con `getHistoria` y las zonas de la ficha se guardan dentro de `createEntrada`, en el mismo envío de la nota. `createFicha` queda eliminado del contrato objetivo y solo puede mencionarse como estado actual de v1.yaml.

## 2. Dentro y fuera de alcance

**Dentro.** `/profesional/mis-pacientes`; `/profesional/mis-pacientes/nueva`; `/profesional/mis-pacientes/[historiaId]`; componente `FichaGrafica`; alta de paciente e historia; entradas inmutables con zonas incluidas; `/panel/historia-clinica` informativa sin datos.

**Fuera.** Videoconsultas; copiar historias desde Geblix ([P-9](../preguntas-abiertas.md), migración del backend); compartir historias entre profesionales; acceso de auditoría del panel; foto del paciente hasta PA-4.4; edición o borrado de entradas. La impresión/exportación de historias se especifica en el [anexo B](etapa-4-historia-clinica-podologica.md) (por layout de la versión, con permiso `historia.exportar`), no en esta etapa base.

## 3. Roles

| Rol                         | Historias clínicas                                             | Ficha gráfica |
| --------------------------- | -------------------------------------------------------------- | ------------- |
| `profesional`               | Propio                                                         | Propio        |
| `presidencia`               | No                                                             | No            |
| `secretaria`                | No                                                             | No            |
| `tesoreria`                 | No                                                             | No            |
| `administrador_institucion` | No contenido clínico; administra plantillas solo en el anexo B | No            |
| `administrador_plataforma`  | No acceso clínico del tenant                                   | No            |
| `paciente`                  | No accede por interfaz en esta etapa                           | No            |
| Público                     | No                                                             | No            |

El control real es de API/RLS. La interfaz no es la barrera: igualmente evita exponer datos, prefetch y títulos sensibles.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.

## 4. Historias de usuario

### H-4.1 — crear una historia clínica

Trazabilidad: CA-4.1. Pantalla o pieza: /profesional/mis-pacientes/nueva.

- **Dado** un profesional ficticio inició sesión
- **Cuando** busca el documento ficticio `00000000`, completa el nombre si no existe y guarda usando el locator accesible `getByRole('button', { name: 'Abrir historia' })`.
- **Y** la API simulada responde 200 en `GET /v1/pacientes?documentoTipo=DNI&documentoNumero=00000000` (`listPacientes`) con cero resultados, 201 en `POST /v1/pacientes` (`createPaciente`, DTO `PacienteAlta`) y 201 en `POST /v1/historias-clinicas` (`createHistoria`, body `{ pacienteId: '<uuid>' }`). Si la persona ya existe, `409 PACIENTE_EXISTENTE` trae `pacienteId`; si la historia ya existe, `409 HISTORIA_EXISTENTE` trae `historiaId` y se abre esa historia.
- **Entonces** se navega al detalle y se lee «Historia clínica creada», sin exponer documento ni nombre del paciente en la URL o el título de la pestaña.
- Test e2e: `e2e/etapa-4/historias.spec.ts › «crea historia de un paciente propio»`.

### H-4.2 — consultar lista y detalle

Trazabilidad: CA-4.1. Pantalla o pieza: /profesional/mis-pacientes y /profesional/mis-pacientes/[historiaId].

- **Dado** existen historias ficticias del profesional
- **Cuando** abre la lista y entra a una historia usando el locator accesible `getByRole('link', { name: 'Ver historia' })`.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas` (`listHistorias`) con `{ datos: [{ id: '<uuid>', paciente: { id: '<uuid>', nombreCompleto: '<paciente>', documentoNumero: '00000000' }, creadaEn: '<fecha>', ultimaEntradaEn: '<fecha>' }], siguienteCursor: null }` y 200 en `GET /v1/historias-clinicas/{historiaId}` (`getHistoria`) con `HistoriaDetalle` ficticia.
- **Entonces** la lista muestra pacientes ficticios y el detalle abre identificación, entradas y zonas guardadas.
- Test e2e: `e2e/etapa-4/historias.spec.ts › «consulta lista y una historia propia»`.

### H-4.3 — agregar una nota de consulta con zonas marcadas

Trazabilidad: CA-4.1. Pantalla o pieza: /profesional/mis-pacientes/[historiaId].

- **Dado** el profesional está en una historia propia
- **Cuando** escribe una nota ficticia, marca zonas y guarda usando el locator accesible `getByRole('button', { name: 'Guardar nota' })`.
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/entradas` (`createEntrada`, DTO `EntradaAlta`) con `{ id: '<uuid>', nota: '<nota>', creadaEn: '<fecha>', corrigeEntradaId: null, corregidaPor: null, fichas: [{ id: '<uuid>', zona: '<zona>', detalle: '<detalle>' }] }`.
- **Entonces** la entrada aparece al inicio de la historia, las zonas quedan visibles y se lee «Nota guardada».
- Test e2e: `e2e/etapa-4/notas.spec.ts › «agrega una nota de consulta con zonas marcadas»`.

### H-4.4 — marcar una zona tocando la silueta

Trazabilidad: CA-4.2. Pantalla o pieza: FichaGrafica.

- **Dado** existe una historia propia y el catálogo de zonas ya fue definido
- **Cuando** toca una zona de la silueta usando el locator accesible `getByRole('button', { name: 'Zona ficticia de prueba' })`.
- **Y** la API simulada responde 201 en `createEntrada` con una entrada cuyo array `fichas` contiene `{ zona: '<codigo-ficticio>', detalle: '<detalle ficticio>' }`.
- **Entonces** la zona queda seleccionada con patrón y borde, se lee su nombre y al guardar la nota se envía en el mismo cuerpo de la entrada.
- Test e2e: `e2e/etapa-4/ficha-grafica.spec.ts › «marca una zona tocando la silueta»`.

### H-4.5 — marcar una zona con teclado o lista

Trazabilidad: CA-4.2. Pantalla o pieza: FichaGrafica.

- **Dado** la persona no puede usar el gesto de tocar el dibujo
- **Cuando** elige la misma zona desde la lista equivalente usando el locator accesible `getByRole('radio', { name: 'Zona ficticia de prueba' })`.
- **Y** la API simulada responde 201 en `createEntrada` con la zona ficticia dentro de `fichas`.
- **Entonces** la selección se sincroniza con la silueta y el lector de pantalla anuncia el nombre de zona.
- Test e2e: `e2e/etapa-4/ficha-grafica.spec.ts › «marca una zona desde la lista accesible»`.

### H-4.6 — ver la zona guardada al volver

Trazabilidad: CA-4.2. Pantalla o pieza: /profesional/mis-pacientes/[historiaId].

- **Dado** una entrada ficticia quedó guardada con zonas
- **Cuando** la persona cierra y vuelve a abrir la historia usando el locator accesible `getByRole('link', { name: 'Ver historia' })`.
- **Y** la API simulada responde 200 en `GET /v1/historias-clinicas/{historiaId}` (`getHistoria`) con `HistoriaDetalle` cuya `entradas.datos[0].fichas` contiene la zona ficticia.
- **Entonces** la zona guardada aparece marcada sin tener que guardar de nuevo.
- Test e2e: `e2e/etapa-4/ficha-grafica.spec.ts › «muestra la zona guardada al reabrir la historia»`.

### H-4.7 — bloquear una historia ajena

Trazabilidad: CA-4.3. Pantalla o pieza: /profesional/mis-pacientes/[historiaId].

- **Dado** hay dos sesiones ficticias de profesionales distintos
- **Cuando** el segundo abre la URL de una historia del primero.
- **Y** la API simulada responde 404 uniforme en `GET /v1/historias-clinicas/{historiaId}` con problem+json `codigo: 'NO_ENCONTRADO'`, sin cuerpo con datos clínicos.
- **Entonces** se muestra el mensaje de acceso denegado o no encontrado y no hay nombre, documento ni notas en el HTML. La aserción accesible principal es `getByRole('heading', { name: 'No tiene acceso a esta historia' })`.
- Test e2e: `e2e/etapa-4/privacidad.spec.ts › «profesional sin acceso no ve historia ajena»`.

### H-4.8 — no permitir historias a roles del panel

Trazabilidad: CA-4.3. Pantalla o pieza: /panel/historia-clinica.

- **Dado** una persona del panel tiene sesión
- **Cuando** abre `/panel/historia-clinica` o una URL clínica directa.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `roles: ['secretaria']` y 403 en cualquier lectura clínica con problem+json `codigo: 'SIN_PERMISO'`.
- **Entonces** solo ve una página informativa sin datos clínicos. La aserción accesible principal es `getByRole('heading', { name: 'Historia clínica' })`.
- Test e2e: `e2e/etapa-4/privacidad.spec.ts › «rol del panel no accede a historias»`.

### H-4.9 — reconocer al paciente por teléfono sin inventar foto

Trazabilidad: sin CA directa. Pantalla o pieza: /profesional/mis-pacientes/[historiaId].

- **Dado** el paciente ficticio tiene teléfono cargado y la foto sigue fuera por PA-4.4
- **Cuando** se abre la historia.
- **Y** la API simulada responde 200 en `getHistoria` con `paciente: { id: '<uuid>', documentoTipo: 'DNI', documentoNumero: '00000000', nombreCompleto: '<paciente>', telefono: '<telefono ficticio>' }`.
- **Entonces** la identificación muestra nombre y teléfono si existen, no inventa foto ni la solicita. La aserción accesible principal es `getByRole('heading', { name: 'Identificación del paciente' })`.
- Test e2e: `e2e/etapa-4/identificacion.spec.ts › «muestra nombre y teléfono sin inventar foto»`.

### H-4.10 — corregir una entrada sin editarla

Trazabilidad: CA-4.1. Pantalla o pieza: /profesional/mis-pacientes/[historiaId].

- **Dado** una entrada ficticia ya fue guardada
- **Cuando** el profesional elige «Corregir» y envía una nueva nota usando el locator accesible `getByRole('button', { name: 'Guardar corrección' })`.
- **Y** la API simulada responde 201 en `createEntrada` con `corrigeEntradaId: '<uuid>'` y la entrada original sigue inmutable.
- **Entonces** la original aparece marcada «Corregida» con enlace a la corrección y no existe acción de editar ni borrar entradas.
- Test e2e: `e2e/etapa-4/correcciones.spec.ts › «corrige una entrada creando otra»`.

## 5. Reglas de negocio visibles en la UI

- **RN-4.1.** Nunca se usa `"use cache"` ni caché compartida para historias; `Cache-Control: no-store`.
- **RN-4.2.** No hay prefetch de historias desde listados.
- **RN-4.3.** El título de pestaña es genérico («Historia clínica») y no incluye nombre del paciente, porque el historial del navegador y las pestañas lo expondrían.
- **RN-4.4.** Nombre, documento, identificadores o datos clínicos nunca van en la URL visible del navegador ni en query strings compartibles. La búsqueda exacta `listPacientes` usa query del contrato solo en la llamada servidor-servidor, sin caché ni logs.
- **RN-4.5.** Guardar la entrada con zonas no es optimista: espera confirmación y solo entonces muestra «Nota guardada».
- **RN-4.6.** Cerrar sesión limpia caché del router.
- **RN-4.7.** La inactividad con aviso y cierre es «a definir» con el Colegio; no se inventan minutos.
- **RN-4.8.** No se imprimen historias en esta etapa base; la exportación e impresión pertenecen al anexo B.
- **RN-4.9.** Ningún dato clínico viaja por canales de tiempo real.
- **RN-4.10.** Los logs del frontend y herramientas de error no registran datos clínicos ni identificadores de paciente.

## 6. Pantallas y rutas

### Mis pacientes

- **Ruta y grupo:** `/profesional/mis-pacientes`, grupo `(profesional)`
- **Propósito:** listar historias propias y buscar localmente sin exponer datos en la navegación.
- **Quién:** `profesional`.
- **Componentes:** `Input` de búsqueda, lista de tarjetas compactas o `Table` desde md, `Empty`, `Skeleton`, `AvatarFallback` con iniciales controladas; no hay foto mientras PA-4.4 esté abierta.
- **Datos:** `GET /v1/historias-clinicas?limite&cursor` (`listHistorias`, DTO objetivo `Pagina<HistoriaResumen { id, paciente{id,nombreCompleto,documentoNumero}, creadaEn, ultimaEntradaEn }>`; propuesto en la spec del backend, etapa 4; hoy v1.yaml: operación sin schema completo).
- **Estados:**
  - Cargando: skeleton con la forma de buscador y las filas con paciente, creación y última entrada; no un spinner solo.
  - Vacío: Todavía no hay historias propias. Abra la primera desde «Nueva historia» o ajuste la búsqueda.
  - Error: «No pudimos cargar sus pacientes. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ven pacientes propios con la menor cantidad de datos necesarios y un enlace «Ver historia».
- **Acciones y feedback:** Buscar localmente; abrir historia; acceso a «Nueva historia». Nombre y teléfono se actualizan con `PATCH /v1/pacientes/{pacienteId}` (`updatePaciente`) cuando se edita la identificación. Nada de prefetch masivo de detalles clínicos.
- **Responsive:** Mobile: lista de filas grandes; md: tabla o lista en dos columnas según densidad; lg/xl: contenido acotado de panel.
- **Caché:** Nunca `"use cache"`; `Cache-Control: private, no-store`; sin prefetch de historias.

### Nueva historia

- **Ruta y grupo:** `/profesional/mis-pacientes/nueva`, grupo `(profesional)`
- **Propósito:** abrir la historia de un paciente propio con el mínimo de datos que el contrato defina.
- **Quién:** `profesional`.
- **Componentes:** `Field`, `Input`, `Button`, resumen de errores.
- **Datos:** Primero `GET /v1/pacientes?documentoTipo=DNI&documentoNumero=<documento>` (`listPacientes`, 0 o 1 resultado); si no existe, `POST /v1/pacientes` (`createPaciente`, DTO `PacienteAlta`, `409 PACIENTE_EXISTENTE` con `pacienteId`); después `POST /v1/historias-clinicas` (`createHistoria`, body `{ pacienteId }`, `409 HISTORIA_EXISTENTE` con `historiaId`). Propuestos en la spec del backend, etapa 4; hoy v1.yaml: no existen pacientes ni body completo de historia. El DNI va en el formulario, nunca en la URL ni en el título.
- **Estados:**
  - Cargando: skeleton con la forma de campo de búsqueda por documento y los campos de alta si no existe el paciente; no un spinner solo.
  - Vacío: No aplica: esta pantalla busca o crea una historia; no muestra una colección vacía.
  - Error: «No pudimos abrir la historia. Conserve lo escrito, revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: redirige al detalle con «Historia clínica creada».
- **Acciones y feedback:** «Abrir historia»; no se inventan campos clínicos ni identificadores fuera de `PacienteAlta`.
- **Responsive:** Una columna en mobile; campos grandes; desde md ancho de lectura.
- **Caché:** Sin caché; nunca envía datos en query string.

### Detalle de historia

- **Ruta y grupo:** `/profesional/mis-pacientes/[historiaId]`, grupo `(profesional)`
- **Propósito:** consultar identificación, entradas y fichas de una historia propia.
- **Quién:** `profesional` propietario/autorizado.
- **Componentes:** `Tabs` o secciones, `Timeline` de producto si se construye, `Textarea` para nota, `Alert`, `Skeleton`.
- **Datos:** `GET /v1/historias-clinicas/{historiaId}` (`getHistoria`, DTO `HistoriaDetalle` con `entradas: Pagina<Entrada>`; `404 NO_ENCONTRADO` uniforme si es ajena; lectura auditada) y `POST /v1/historias-clinicas/{historiaId}/entradas` (`createEntrada`, DTO `EntradaAlta { nota 1–10.000, fichas[0–20]{zona, detalle?}, corrigeEntradaId? }`). Propuestos en la spec del backend, etapa 4; hoy v1.yaml: no existe detalle ni entradas, y `createFicha` queda solo como estado actual superado.
- **Estados:**
  - Cargando: skeleton con la forma de la identificación mínima, la línea de entradas y el formulario de nueva consulta; no un spinner solo.
  - Vacío: Todavía no hay entradas en esta historia. Escriba la primera nota de consulta.
  - Error: «No pudimos cargar la historia. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: muestra identificación, entradas y fichas devueltos por `HistoriaDetalle`; no completa datos ausentes con suposiciones.
- **Acciones y feedback:** Guardar nota y zonas usa un solo envío `createEntrada` y no es optimista; «Corregir» crea otra entrada, nunca edita la original.
- **Responsive:** Mobile: secciones apiladas y ficha debajo; lg: ficha y lista equivalente lado a lado; título de pestaña genérico «Historia clínica».
- **Caché:** Nunca cache; `no-store`; IDs solo en path, nunca datos personales en query.

### Ficha gráfica

- **Ruta y grupo:** componente dentro del detalle de historia
- **Propósito:** marcar la zona afectada en siluetas de pie izquierdo y derecho.
- **Quién:** `profesional` propietario/autorizado.
- **Componentes:** `FichaGrafica` de producto en SVG, botones o radios por zona, `Textarea` para detalle, `Button` de guardar, `Alert`.
- **Datos:** La selección de zona no se envía sola: se guarda dentro de `createEntrada` como `fichas[{ zona, detalle? }]` junto con la nota de consulta. Catálogo de zonas pendiente en P-17.
- **Estados:**
  - Cargando: skeleton con la forma de las siluetas de pie izquierdo y derecho, la lista de zonas y el campo de detalle; no un spinner solo.
  - Vacío: Todavía no hay zonas marcadas en esta entrada; elija una zona o use la lista.
  - Error: «No pudimos guardar la zona marcada. Conserve la nota, revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: la zona seleccionada se ve con patrón y borde y se anuncia por nombre; «Zona guardada» aparece solo tras confirmación.
- **Acciones y feedback:** Tocar una zona o elegirla en lista; guardar espera la API. En producción no se habilita hasta cerrar [P-17](../preguntas-abiertas.md); en e2e se usa un catálogo ficticio.
- **Responsive:** Mobile: silueta con zoom o objetivos de al menos 24px y lista debajo; lg: dibujo y lista equivalente al costado.
- **Caché:** Sin caché; ningún dato clínico por tiempo real.

### Historia clínica en el panel

- **Ruta y grupo:** `/panel/historia-clinica`, grupo `(panel)`
- **Propósito:** informar que el panel no administra historias mientras no exista acceso de auditoría acordado.
- **Quién:** roles de panel; ninguno accede a contenido clínico.
- **Componentes:** `Empty`, `Alert`, enlaces institucionales mínimos.
- **Datos:** No consume historias. Pregunta P-35.
- **Estados:**
  - Cargando: skeleton con la forma de aviso informativo de la página; no un spinner solo.
  - Vacío: No aplica: la página informa una restricción y no lista historias.
  - Error: No aplica: la página informativa no consulta historias clínicas.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: la página es informativa y no contiene datos de pacientes.
- **Acciones y feedback:** Ninguna acción clínica. Si en el futuro se acuerda auditoría, se especifica aparte.
- **Responsive:** Una columna de lectura.
- **Caché:** Página estática informativa, sin datos.

## 7. Flujos y formularios

### Abrir historia

1. El profesional entra a `/profesional/mis-pacientes/nueva`.
2. El formulario pide DNI para buscar exactamente y, solo si no existe paciente, nombre completo y teléfono opcional. El DNI nunca va en la URL ni en el título.
3. La Server Action valida con zod, exige rol `profesional`, busca con `listPacientes`, crea paciente si corresponde y abre la historia con `createHistoria`.
4. Un `409 PACIENTE_EXISTENTE` usa el `pacienteId` recibido; un `409 HISTORIA_EXISTENTE` abre la historia recibida. No se guarda borrador clínico fuera del formulario.

### Marcar zona

1. Se abre la ficha dentro de la historia.
2. Si el Colegio todavía no definió el catálogo en P-17, la implementación productiva queda bloqueada con ese aviso; no se inventan zonas reales.
3. Cuando existe, cada zona es un `button` o `radio` con nombre accesible del catálogo.
4. La lista equivalente permite operar sin gesto preciso.
5. Guardar envía una sola `EntradaAlta` con `nota` y `fichas[{ zona, detalle? }]` y espera el 201.
6. Al volver, `getHistoria` devuelve las entradas con sus fichas y las zonas guardadas aparecen marcadas.

### Acceso denegado

Una historia ajena devuelve 404 uniforme sin distinguir existencia. La pantalla dice «No tiene acceso a esta historia» y no adjunta datos.

## 8. Experiencia de uso

La pantalla clínica tiene que ser calma y rápida de leer durante la atención. No se usa una estética lúdica. La ficha es el único elemento visual fuerte; el resto es texto claro, secciones y acciones grandes.

La alternativa por lista no está escondida: en mobile queda debajo del dibujo y en desktop al lado. La selección tiene patrón y borde, no solo color. El profesional puede usar una mano y volver atrás sin perder una nota escrita cuando la API no está disponible.

## 9. Seguridad y privacidad

Aplican la Ley 26.529 de derechos del paciente, en particular confidencialidad e integridad de la historia clínica, y la Ley 25.326 por tratarse de datos sensibles de salud. Traducción concreta a interfaz:

- acceso solo del profesional autorizado, verificado en servidor y API;
- 403/404 sin filtrar existencia ni datos;
- sin caché ni prefetch;
- títulos de pestaña genéricos;
- sin query strings sensibles;
- cierre de sesión que limpia navegación privada;
- sin datos clínicos en logs, analítica ni canales de tiempo real;
- contenido clínico nunca en páginas públicas.

La RLS y la API son la barrera. La UI reduce exposición accidental y no compensa una API insegura.

## 10. Requisitos no funcionales

- Cada zona tiene nombre accesible y foco visible sobre el SVG.
- La alternativa a gestos cumple WCAG 2.5.7; los objetivos son de al menos 24px o se amplía la silueta.
- La selección no depende de color.
- El lector de pantalla anuncia guardado y errores.
- Rendimiento: SVG ligero, sin librería de gráficos pesada; listas con `content-visibility` si crecen.
- SEO no aplica: zona privada, `noindex` por robots de zona y sin sitemap.

## 11. Estrategia de tests

- e2e por historia con dos sesiones de profesionales para privacidad.
- axe en lista, nueva, detalle y ficha.
- Visual en tres viewports de la ficha, con animaciones desactivadas.
- Unitarios de sincronización lista/SVG y validación de detalle.
- Verificación explícita de que HTML y respuestas de error no contienen datos clínicos ficticios.

## 12. Dependencias

Depende de la etapa 0 y de la etapa 1 para sesión y correspondencia del profesional. La etapa 2 es una dependencia blanda: un paciente puede venir de un turno, pero no es obligatorio. Depende del backend etapa 4 y de la publicación en v1.yaml de pacientes, detalle, entradas y fichas ya propuestos.

## 13. Riesgos y mitigaciones

| Riesgo                                                               | Mitigación                                                                                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| El YAML publicado todavía no incluye pacientes, detalle ni entradas. | Mocks alineados a la spec del backend y publicación pendiente en v1.yaml.                                     |
| Catálogo de zonas inexistente.                                       | Ficha deshabilitada hasta [P-17](../preguntas-abiertas.md).                                                   |
| Exposición accidental de salud.                                      | Medidas RN-4 y tests de privacidad con dos sesiones.                                                          |
| Geblix cambia o bloquea migración.                                   | [P-9](../preguntas-abiertas.md); no migrar en frontend.                                                       |
| El profesional pierde texto si la API falla.                         | Conservar lo escrito localmente en la sesión de pantalla y avisar, sin enviarlo a almacenamiento persistente. |

## 14. Preguntas abiertas

- [P-9](../preguntas-abiertas.md): novedad de Geblix.
- [P-17](../preguntas-abiertas.md): zonas de la ficha gráfica.
- [P-18](../preguntas-abiertas.md): foto y teléfono del paciente.
- [P-34](../preguntas-abiertas.md): publicación en v1.yaml de pacientes, historia y entradas propuestos por el backend.
- PA-4.1: copia de la historia para el paciente.
- PA-4.2: cifrado de historia clínica.
- PA-4.3: acceso de profesional no habilitado.
- PA-4.4: foto del paciente.
- PA-4.5: unicidad de paciente.
- [P-35](../preguntas-abiertas.md): pantalla del panel.

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                                             | Terminado cuando                                                                      |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| T-4.01 | Construir lista `/profesional/mis-pacientes` solo con campos que la API devuelva.                                       | Test de lista verde con API simulada y sin datos extra.                               |
| T-4.02 | Construir `/profesional/mis-pacientes/nueva` con búsqueda exacta de paciente, alta si no existe y apertura de historia. | Test de creación y de conflictos `PACIENTE_EXISTENTE`/`HISTORIA_EXISTENTE` verde.     |
| T-4.03 | Construir detalle con `getHistoria`, lista de entradas y fichas dentro de cada entrada.                                 | Test de detalle y reingreso verde.                                                    |
| T-4.04 | Implementar componente `FichaGrafica` con SVG accesible, zonas como botones y selección no solo por color.              | Test de teclado y axe verdes.                                                         |
| T-4.05 | Implementar lista equivalente de zonas sincronizada con la silueta.                                                     | `e2e/etapa-4/ficha-grafica.spec.ts › «marca una zona desde la lista accesible»` pasa. |
| T-4.06 | Implementar guardado de nota y zonas con `createEntrada` sin optimistic UI.                                             | Test de «Zona guardada» solo después del 201.                                         |
| T-4.07 | Diseñar estado deshabilitado de ficha hasta definir catálogo.                                                           | Revisión muestra aviso exacto y ninguna nomenclatura inventada.                       |
| T-4.08 | Verificar privacidad con dos sesiones de profesionales y roles de panel.                                                | Tests de privacidad verdes y sin datos clínicos en HTML/red.                          |
| T-4.09 | Configurar cierre por inactividad solo cuando el tiempo se defina con el Colegio.                                       | Hasta entonces queda documentado «a definir» sin inventar minutos.                    |
| T-4.10 | Actualizar `mapa-del-sitio.md`, `integracion-api.md` y `backlog.md` si cambian rutas o contrato.                        | Documentos alineados.                                                                 |
| T-4.11 | Prueba de aceptación y capacitación breve con el Colegio.                                                               | Checklist fuera de git completo.                                                      |
| T-4.12 | Implementar corrección de entradas con `corrigeEntradaId` y marca «Corregida».                                          | `e2e/etapa-4/correcciones.spec.ts › «corrige una entrada creando otra»` pasa.         |
