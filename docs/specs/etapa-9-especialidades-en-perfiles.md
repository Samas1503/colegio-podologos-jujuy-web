# Etapa 9 — Especialidades en los perfiles

> **Planificada — no implementar hasta su aprobación. Etapa futura posterior a la etapa 6.**

Estado: planificada, sin implementar. Fecha: 2026-12-14.

Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-9-especialidades-en-perfiles.md). Referencias: [reunión del 2026-12-13](../referencias/reunion-2026-12-13.md), ADR 0022 del backend (especialidades diferidas en los perfiles), [etapa 1 — legajos y credencial](etapa-1-legajos-y-credencial.md), [etapa 3 — portal público](etapa-3-portal-publico.md).

## 1. Qué es esta etapa

La reunión del 2026-12-13 decidió diferir las especialidades al inicio: todos los matriculados ejercen podología general y **ninguna pantalla muestra especialidades** —ni el padrón, ni el perfil público, ni la ficha del legajo— hasta la activación futura. Esa decisión quedó registrada en la ADR 0022 del backend. La etapa 9 es la vuelta de lo diferido: la etapa 3 salió sin especialidades y acá se suman.

Ejemplos mencionados en la reunión: pie diabético, heridas, ortopodología, biomecánica y otras. Son ejemplos, no la lista definitiva. **PA-9.1:** la lista completa de especialidades la envía la presidencia, con la etiqueta pública, el orden y el respaldo esperado de cada una. No se inventan especialidades en la interfaz.

Este documento es solo un plan de pantallas. No hay rutas, componentes, catálogos, fixtures ni tests que construir ahora. El catálogo, la validación institucional, la migración del campo técnico existente y el contrato viven en la spec del backend.

## 2. Objetivo previsto

Cuando se apruebe, permitir que el Colegio mantenga un catálogo controlado de especialidades, que presidencia o secretaría las asigne a los legajos con validación y que el público las vea en el perfil del profesional y pueda buscar o filtrar por ellas en el padrón.

La función busca que el público identifique matriculados por área de práctica sin convertir cursos sueltos en especialidades ni permitir autodeclaraciones no verificadas. **El profesional no se autoasigna especialidades**: la alta y la edición de las especialidades de un legajo las hace presidencia o secretaría desde el panel.

## 3. Alcance funcional previsto

| Dentro previsto                                                                 | Fuera previsto                                                          | Estado                           |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------- |
| Administración del catálogo del Colegio desde el panel                          | Lista definitiva de especialidades                                      | PA-9.1, la envía presidencia     |
| Asignación y revocación de especialidades del legajo por presidencia/secretaría | Autoasignación directa del profesional desde su zona                    | Prohibido                        |
| Indicación visible del estado de validación en el panel                         | Convertir cualquier curso en especialidad por sí solo                   | Regla propuesta del backend      |
| Especialidades visibles en el perfil público del profesional y en el padrón     | Exposición de documentos, motivos, historial de validación ni respaldos | Fuera                            |
| Filtro o búsqueda por especialidad en el padrón, si el backend lo especifica    | Ranking, recomendación comercial o comparación de profesionales         | Fuera                            |
| Lectura de las propias especialidades por el profesional en su legajo           | Edición de especialidades por el profesional                            | Prohibido                        |
| Texto libre de especialidades escrito a mano en cada perfil                     | —                                                                       | Descartado como diseño propuesto |

## 4. Dependencias y orden

1. La ADR 0022 del backend rige hasta la aprobación: contrato, mappers, funciones y vistas no exponen la clave `especialidades` y ninguna pantalla las muestra.
2. La [etapa 3](etapa-3-portal-publico.md) tiene que mantener funcionando el padrón y lo que la especificación defina para los perfiles públicos.
3. La [etapa 1](etapa-1-legajos-y-credencial.md) y la validación de formación del legajo sostienen la verificación institucional.
4. PA-9.1 tiene que estar cerrada antes de cargar el catálogo inicial.
5. El backend decide el destino del campo técnico `profesionales.especialidades` (preparación inerte de la adenda del legajo) antes de activar la interfaz.

## 5. Roles y acceso previsto

Permiso fijado por la interfaz común del backend: `especialidad.gestionar`.

| Rol                                       | Acceso previsto en pantalla                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `presidencia`                             | Administra el catálogo y asigna o revoca especialidades validadas en los legajos         |
| `secretaria`                              | Igual que presidencia                                                                    |
| `tesoreria`                               | Sin acceso a la gestión                                                                  |
| `administrador_institucion` (planificado) | **A definir** según la interfaz común del backend; mientras tanto se deniega por defecto |
| `profesional`                             | Ve sus propias especialidades en su legajo, en solo lectura; no se autoasigna ni edita   |
| `paciente`, público                       | Solo ven especialidades validadas y vigentes en padrón y perfil público                  |

## 6. Pantallas planificadas (propuestas)

Ninguna pantalla se construye ahora. Las rutas son propuestas y se confirman en la spec final.

### Catálogo de especialidades en el panel

- **Ruta y grupo:** `/panel/especialidades`, grupo `(panel)` (propuesta).
- **Propósito:** administrar el catálogo de especialidades del Colegio: alta, ajuste de etiquetas visibles, orden y activación o desactivación.
- **Quién:** `presidencia` y `secretaria` (`especialidad.gestionar`).
- **Componentes:** `Table` desde md, tarjetas en mobile, formulario corto de alta, `Badge` textual de estado («Activa», «Desactivada»), `AlertDialog` de confirmación, `Empty`, `Skeleton`.
- **Datos:** catálogo resuelto del tenant (conceptual; la spec final del backend define el contrato de administración del catálogo).
- **Estados:**
  - Cargando: skeleton con la forma de las filas del catálogo; no un spinner solo.
  - Vacío: «Todavía no hay especialidades cargadas. La lista inicial la define la presidencia.»
  - Error: «No pudimos cargar las especialidades. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: etiqueta, estado y orden; una especialidad con asignaciones no se borra: se desactiva.
- **Acciones y feedback:** desactivar pide confirmación porque deja de mostrarse en perfiles nuevos; nunca hay borrado físico de una especialidad usada.
- **Responsive:** tarjetas en mobile; tabla desde md.
- **Caché:** Sin caché; `private, no-store`.

### Asignación en la ficha del legajo

- **Ruta y grupo:** dentro de `/panel/legajos/[profesionalId]`, sección de especialidades (propuesta).
- **Propósito:** asignar o revocar especialidades del legajo con validación institucional.
- **Quién:** `presidencia` y `secretaria`.
- **Componentes:** lista de especialidades vigentes del legajo, selector desde el catálogo resuelto, aviso de validación según la formación del legajo, `AlertDialog` de confirmación para revocar con motivo acotado.
- **Datos:** asignaciones del legajo (conceptual). La validación sigue lo que especifique el backend: una especialidad se asigna cuando existe una especialización validada o respaldo suficiente en el legajo; un curso aislado no alcanza como regla propuesta.
- **Estados:**
  - Sin respaldo suficiente: «Este legajo no tiene una especialización validada que respalde esta especialidad.» según la regla final; el sistema impide la asignación o exige confirmar la validación, según lo que especifique el backend.
  - Error: «No pudimos guardar la especialidad. Intente de nuevo.»
  - Éxito: «Especialidad asignada» y la fila queda visible con su estado.
- **Acciones y feedback:** revocar registra un motivo administrativo acotado; el motivo nunca se muestra al público.
- **Caché:** Sin caché; `private, no-store`.

### Especialidades en el legajo propio del profesional

- **Ruta y grupo:** dentro de `/profesional/mi-legajo` (propuesta).
- **Propósito:** que el profesional vea sus especialidades validadas y vigentes.
- **Quién:** `profesional`, solo lectura sobre su propio legajo.
- **Componentes:** lista simple de etiquetas con estado.
- **Datos:** las mismas asignaciones visibles por el contrato del legajo propio (conceptual).
- **Estados:**
  - Vacío: «Todavía no tiene especialidades asignadas. Las especialidades las valida y asigna el Colegio según su formación.»
  - Éxito: etiquetas públicas de las especialidades vigentes, sin acciones de edición.
- **Regla:** no hay botón de agregar ni editar: la interfaz deja explícito que la asignación la hace el Colegio.

### Perfil público y padrón

- **Ruta y grupo:** perfil público del profesional según la especificación de la etapa 3 y `/padron`, grupo `(publico)` (propuesta).
- **Propósito:** mostrar las especialidades validadas y vigentes en el perfil público y como dato resumido en el padrón, con filtro o búsqueda por especialidad **si el backend lo especifica en el contrato final**.
- **Quién:** público.
- **Componentes:** etiquetas de texto junto al nombre y la matrícula; selector o chips de filtro por especialidad con conteo, como parte de la búsqueda del padrón.
- **Datos:** la reintroducción del campo `especialidades` en las respuestas públicas la decide el backend; el filtro usa códigos estables del catálogo, no texto libre.
- **Estados:**
  - Vacío: «No hay profesionales habilitados con esa especialidad.» sin revelar asignaciones internas, revocadas ni de profesionales no habilitados.
  - Éxito: solo especialidades vigentes de profesionales habilitados, con las etiquetas públicas del catálogo.
- **Regla:** no se muestran documentos, motivos, historial, respaldos ni fechas de validación. Una especialidad no certifica habilitación adicional ni reemplaza la verificación de credencial: el padrón sigue mostrando solo profesionales habilitados.
- **Caché:** la misma del padrón de la etapa 3; una revocación deja de mostrarse dentro del TTL previsto.

## 7. Historias de usuario preliminares

Historias orientativas, sin tests e2e asignados: los tests y locators finales se escriben al aprobar la etapa. Datos ficticios.

### H-9.1 — administrar el catálogo

- **Dado** presidencia autenticada y la lista aprobada por PA-9.1
- **Cuando** crea una especialidad del catálogo con `getByRole('button', { name: 'Agregar especialidad' })`.
- **Entonces** la especialidad queda disponible para asignar, con su etiqueta pública.
- **Y** el público no ve ningún cambio hasta que haya asignaciones vigentes.

### H-9.2 — asignar una especialidad validada

- **Dado** el legajo de una profesional ficticia con una especialización validada que la respalda
- **Cuando** secretaría asigna la especialidad «pie diabético» —ejemplo pendiente de PA-9.1— desde el catálogo en la ficha del legajo.
- **Entonces** la asignación queda vigente y visible en la ficha.
- **Y** el perfil público la muestra dentro del plazo de caché previsto.

### H-9.3 — rechazar una asignación sin respaldo suficiente

- **Dado** un legajo sin especialización ni respaldo válido para una especialidad
- **Cuando** presidencia intenta asignarla con la regla de evidencia activa.
- **Entonces** la interfaz impide la asignación o exige confirmar la validación, según lo que especifique el backend.
- **Y** muestra la explicación «Este legajo no tiene una especialización validada que respalde esta especialidad.» sin inventar criterios propios.

### H-9.4 — el profesional no se autoasigna

- **Dado** un profesional autenticado en `/profesional/mi-legajo`
- **Cuando** revisa sus especialidades.
- **Entonces** las ve en solo lectura, sin acción de agregar, editar ni quitar.
- **Y** cualquier intento de operación de gestión por su parte recibe el aviso de sin permiso.

### H-9.5 — el perfil público muestra solo lo vigente

- **Dado** una profesional habilitada con dos especialidades vigentes y una revocada
- **Cuando** el público abre su perfil.
- **Entonces** ve solo las dos vigentes, con las etiquetas públicas del catálogo.
- **Y** no ve documentos, motivos, historial ni datos internos.

### H-9.6 — filtrar el padrón por especialidad

- **Dado** varios perfiles habilitados con especialidades distintas
- **Cuando** el público filtra el padrón por una especialidad existente.
- **Entonces** ve solo profesionales habilitados que la tienen vigente y visible.
- **Y** una especialidad inexistente o desactivada muestra «No hay profesionales habilitados con esa especialidad.» sin revelar estados internos.

### H-9.7 — revocar deja de mostrar

- **Dado** una especialidad vigente visible en el perfil de una profesional
- **Cuando** presidencia la revoca con motivo administrativo acotado.
- **Entonces** el perfil público y el padrón dejan de mostrarla dentro del plazo de caché previsto.
- **Y** el panel conserva el historial interno de quién la asignó y quién la revocó, sin exponerlo al público.

### H-9.8 — una especialidad usada no se borra

- **Dado** una especialidad del catálogo con asignaciones históricas
- **Cuando** secretaría intenta quitarla del catálogo.
- **Entonces** la interfaz solo ofrece desactivarla y explica que no se borra porque tiene asignaciones.
- **Y** al desactivarla deja de ofrecerse para asignaciones nuevas.

## 8. Reglas visibles RN-9

- **RN-9.1.** La lista inicial la define presidencia en PA-9.1: no se inventan especialidades ni etiquetas en la interfaz, ni siquiera los ejemplos de la reunión como opciones cargadas.
- **RN-9.2.** Las especialidades no son texto libre: el selector siempre sale del catálogo resuelto del Colegio.
- **RN-9.3.** El profesional no se autoasigna ni edita especialidades: su zona es solo lectura y lo deja explícito.
- **RN-9.4.** La validación de respaldo sigue lo que especifique el backend: las especializaciones pesan más que los cursos y un curso aislado no alcanza como regla propuesta. La interfaz muestra el resultado de esa validación sin reinventarla.
- **RN-9.5.** Una especialidad usada nunca se borra: se desactiva o queda histórica.
- **RN-9.6.** Solo se publican asignaciones vigentes de profesionales habilitados. Una especialidad no convierte en habilitado a nadie ni sustituye la verificación de credencial.
- **RN-9.7.** Lo público minimiza datos: solo etiquetas del catálogo; nunca documentos, motivos, respaldos, historial ni fechas de validación.
- **RN-9.8.** El filtro del padrón usa códigos estables del catálogo, no coincidencias de texto libre, y sus resultados no revelan asignaciones revocadas ni internas.
- **RN-9.9.** La activación no cambia nada más del padrón, la verificación de credencial ni los perfiles: es un dato nuevo sobre lo existente.
- **RN-9.10.** Hasta la aprobación de la etapa ninguna pantalla muestra especialidades, ni vacías ni con un valor fijo como «podología general»: esa es la decisión vigente de la ADR 0022 del backend.
- **RN-9.11.** La interfaz no compara ni rankea profesionales por especialidad: el filtro es una búsqueda, no una recomendación.

## 9. Accesibilidad

- Las etiquetas de especialidades son texto real con suficiente contraste, nunca solo color ni íconos sin nombre.
- El filtro del padrón es operable con teclado y lector de pantalla, anuncia la cantidad de resultados con `aria-live` como ya hace la búsqueda del padrón de la etapa 3 y deja el filtro en la URL.
- Los formularios del panel son de a una decisión por paso, con `Label` visible y trato de usted.
- La explicación de por qué el profesional no puede autoasignarse está escrita en español claro: «Las especialidades las valida y asigna el Colegio según su formación.»

## 10. Seguridad y privacidad en la interfaz

- Las pantallas de gestión son `private, no-store` y solo visibles para presidencia y secretaría.
- El motivo de revocación es un texto administrativo acotado que nunca sale del panel; no se muestra al profesional como dato público ni al público.
- La especialidad publicada es un dato profesional visible: se publica solo después de la validación institucional y limitada a etiquetas del catálogo.
- El filtro público no admite parámetros que revelen estados internos; las respuestas de error no confirman existencia de asignaciones.

## 11. Endpoints del backend que consumiría

La spec del backend de la etapa 9 **no define endpoints todavía**: es una etapa planificada y no se cambia `openapi/v1.yaml`. No se inventan rutas aquí. Como orientación, la spec final del backend evalúa:

- administración del catálogo del tenant;
- administración de las asignaciones del legajo;
- ampliación de `GET /v1/publico/{tenantSlug}/profesionales` con filtro por especialidad;
- ampliación de `GET /v1/publico/{tenantSlug}/profesionales/{profesionalId}` para mostrar especialidades validadas;
- ampliación del padrón (`GET /v1/publico/{tenantSlug}/padron`) con el nivel de detalle público que corresponda;
- reintroducción del campo `especialidades` en `PerfilPublicoResumen` y `PerfilPublico` si se confirma esa forma de contrato.

Todo endpoint público se llama desde el servidor de Next con la caché acotada de la etapa 3. Todo endpoint administrativo exige `especialidad.gestionar`.

## 12. Requisitos no funcionales preliminares

| Requisito      | Objetivo preliminar                                                              |
| -------------- | -------------------------------------------------------------------------------- |
| Consistencia   | El filtro usa códigos estables; no depende de coincidencias de texto libre       |
| Minimización   | Las pantallas públicas no exponen validación ni respaldos                        |
| Exactitud      | Una revocación deja de mostrarse dentro del TTL de caché del portal              |
| Compatibilidad | La activación no rompe padrón, verificación de credencial ni perfiles existentes |

## 13. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. PA-9.1 cerrada: lista completa enviada por presidencia, con etiqueta pública, orden y respaldo esperado de cada especialidad.
3. ADR 0022 integrada: antes de activar la etapa, ninguna pantalla ni respuesta expone `especialidades`.
4. Etapa 1 y la validación de formación suficientemente implementadas para sostener la verificación.
5. La spec del backend decide el catálogo final (plataforma+tenant o por tenant) y el destino del campo técnico existente.
6. Una spec completa del frontend con pantallas finales, historias verificables y tareas, escrita en ese momento.

## 14. Fuera de alcance

- Cualquier pantalla, ruta, componente, catálogo, fixture o test antes de la aprobación.
- La lista definitiva de especialidades.
- Acreditación legal adicional, certificación profesional o cambio de habilitación.
- Autoasignación o solicitud de especialidades por el profesional (si alguna vez se agrega una solicitud, sigue requiriendo validación y sería una extensión posterior).
- Ranking, recomendaciones, reseñas o comparación de profesionales.
- Publicación de documentos de respaldo.
- Montos, aranceles o costos.

## 15. Preguntas abiertas

- **PA-9.1** — lista de especialidades: la lista completa la envía presidencia, con la etiqueta pública, el orden y el respaldo esperado de cada una, incluidos los ejemplos pie diabético, heridas, ortopodología y biomecánica. Ver la spec del backend.
- Abierta además: cómo se muestran las especialidades en el padrón sin recargar las filas (dato resumido) y si el perfil público individual del profesional se especifica como parte de esta etapa o ya existe en la etapa 3 al momento de aprobarla.

## 16. Tareas preliminares

| Tarea  | Trabajo                                                                      | Terminado cuando                                                        |
| ------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| T-9.01 | Esperar cierre de PA-9.1 y contrato del backend                              | Lista aprobada y contrato definido, con filtros públicos si corresponde |
| T-9.02 | Escribir la spec final del frontend con pantallas, historias y tests         | Spec actualizada con criterios verificables                             |
| T-9.03 | Construir el catálogo en el panel                                            | H-9.1 y H-9.8 pasan con API simulada y datos ficticios                  |
| T-9.04 | Construir la asignación y revocación en la ficha del legajo                  | H-9.2, H-9.3 y H-9.7 pasan                                              |
| T-9.05 | Mostrar las especialidades en el legajo propio del profesional, solo lectura | H-9.4 pasa                                                              |
| T-9.06 | Mostrar especialidades en perfil público y filtro del padrón                 | H-9.5 y H-9.6 pasan                                                     |
| T-9.07 | Verificar privacidad y compatibilidad                                        | Padrón, credencial y perfiles existentes no se degradan; axe pasa       |

No se inician T-9.03 a T-9.07 antes de la aprobación de la etapa.
