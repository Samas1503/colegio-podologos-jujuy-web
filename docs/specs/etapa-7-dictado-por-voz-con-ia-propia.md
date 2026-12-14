# Etapa 7 — Dictado por voz de la historia clínica con IA propia

> **Planificada — no implementar hasta su aprobación. Etapa futura posterior a la etapa 6.**

Estado: planificada, sin implementar. Fecha: 2026-12-14.

Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-7-dictado-por-voz-con-ia-propia.md). Referencias: [reunión del 2026-12-13](../referencias/reunion-2026-12-13.md), ADR 0025 del backend (dictado por voz con IA propia después de la etapa 6), [etapa 4 — historia clínica](etapa-4-historia-clinica.md), [etapa 6 — comisión por uso](etapa-6-comision-por-uso.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Qué es esta etapa

Decisión de la reunión del 2026-12-13: el dictado de la historia clínica no forma parte de las primeras etapas. Se evalúa como una etapa futura, **después de la etapa 6**, con la IA propia de cada profesional.

La regla central es «trae tu propia IA»: cada profesional conecta y paga su propia suscripción del servicio de IA que elija entre los soportados. La plataforma no compra una suscripción institucional compartida ni el Colegio gestiona una credencial para todos. El costo es de cada profesional y este repositorio no registra montos ni condiciones comerciales: «requiere un servicio pago, a definir por separado».

La salida de la IA nunca entra sola a la historia clínica. En pantalla, la transcripción llega como **borrador** dentro del flujo de la entrada clínica: el profesional la lee completa, la edita si corresponde y la confirma o la descarta. **El texto dictado no se guarda sin confirmar.** La autoría clínica sigue siendo humana y, una vez cerrada la entrada según las reglas de la etapa 4, queda append-only e inmutable como cualquier otra.

Este documento es solo un plan de pantallas. No hay rutas, componentes, fixtures, mocks ni tests que construir ahora. Las reglas de negocio, el cifrado de credenciales, la retención de audio y la auditoría se especifican en el backend; aquí solo se define lo que el profesional ve y opera.

## 2. Objetivo previsto

Cuando se apruebe, permitir que el profesional dicte durante o después de un encuentro y reciba la transcripción como borrador dentro de la pantalla de la historia clínica, reduciendo la carga de escritura sin debilitar:

- la confidencialidad de los datos de salud;
- la revisión y autoría humana;
- la inmutabilidad del registro clínico cerrado;
- la escritura manual como camino base siempre disponible;
- la claridad en pantalla de cuándo se está grabando y cuándo no.

## 3. Alcance funcional previsto

| Dentro previsto                                                                                                 | Fuera previsto                                                                | Estado                    |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------- |
| Pantalla de configuración de la conexión de IA del profesional en su zona                                       | Suscripción institucional compartida o credencial única del Colegio           | Descartado por la reunión |
| Botón de dictado dentro de la entrada de la historia clínica                                                    | Dictado automático permanente o escucha oculta                                | Fuera                     |
| Indicador visible y audible de «escuchando», «procesando» y errores                                             | Grabación en segundo plano o sin indicador                                    | Prohibido                 |
| Borrador de transcripción revisable y editable antes de guardar                                                 | Inserción directa de texto de IA en la historia sin revisión                  | Prohibido                 |
| Aviso en pantalla cuando no hay conexión configurada o el consentimiento falta                                  | Diagnóstico automatizado, sugerencia clínica o codificación CIE-10 automática | Prohibido                 |
| Escritura manual como camino base siempre visible                                                               | Bloquear la entrada manual cuando la IA falla                                 | Prohibido                 |
| Estados de la conexión (`sin_conexion`, `conectada`, `requiere_reconexion`, `desconectada`, conjunto propuesto) | Mostrar la credencial o la clave después de cargada                           | Prohibido                 |
| Lista de servicios soportados y modalidad de credenciales                                                       | Contrato, evaluación y configuración final del proveedor                      | PA-7.1                    |
| Aviso sobre el consentimiento del paciente para ser dictado                                                     | Texto legal, canal y momento exactos del consentimiento                       | PA-7.2                    |

## 4. Dependencias y orden

1. La [etapa 4](etapa-4-historia-clinica.md) tiene que estar implementada y operativa: pacientes, historias, entradas o encuentros, borradores, cierre e inmutabilidad.
2. La etapa 6 tiene que estar resuelta o al menos no bloquear el orden de entrega, porque la reunión ubicó esta función después de ella.
3. PA-7.1 (servicio de IA) y PA-7.2 (consentimiento del paciente) tienen que estar cerradas antes de diseñar las pantallas finales.
4. La spec del backend de esta etapa tiene que definir el contrato antes de escribir pantallas reales.

Mientras tanto no se implementa nada. Toda referencia a rutas, componentes u operaciones de este documento es conceptual.

## 5. Roles y acceso previsto

Permisos fijados por la interfaz común del backend: `integracion_ia.conectar` y `dictado.usar`, ambos de alcance **Propio** del profesional.

| Rol                                       | Acceso previsto en pantalla                                                                    |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `profesional`                             | Configura su propia conexión de IA, dicta y revisa borradores en historias propias             |
| `presidencia`, `secretaria`, `tesoreria`  | Sin acceso: no ven la configuración, el botón de dictado, audio, transcripciones ni borradores |
| `administrador_institucion` (planificado) | Sin acceso al contenido clínico ni a las credenciales                                          |
| `paciente`, público                       | Sin acceso                                                                                     |

Ningún rol institucional ve credenciales, audio, transcripciones ni borradores del profesional. Las pantallas de esta etapa viven solo en el grupo `(profesional)` y ningún enlace aparece en el panel.

## 6. Pantallas planificadas (propuestas)

Ninguna pantalla se construye ahora. Las rutas son propuestas y se confirman en la spec final. Siguen el [sistema de diseño](../sistema-de-diseno.md): cuerpo de 18px, objetivos táctiles de 48px, WCAG 2.2 AA y estados que nunca se comunican solo con color o solo con sonido.

### Configuración de la IA del profesional

- **Ruta y grupo:** `/profesional/integraciones`, grupo `(profesional)` (propuesta). Es la zona donde también viviría la conexión de Google Calendar cuando entre al contrato; la sección de dictado por voz se suma ahí.
- **Propósito:** que el profesional conecte, revise el estado, reconecte o desconecte su propio servicio de IA.
- **Quién:** `profesional`, solo sobre su propia integración.
- **Componentes:** `Card` de estado de la conexión, `Badge` textual de estado, selector del servicio soportado, formulario de credenciales, `AlertDialog` de confirmación para desconectar, `Empty` inicial.
- **Datos:** estado de la integración del profesional (conceptual; la spec final del backend define el contrato). La pantalla nunca muestra la credencial cargada: el campo de la clave es de solo escritura, con el texto «La clave no se puede ver después de guardarla. Si la necesita cambiar, cargue una nueva.»
- **Estados:**
  - Sin conexión: «Todavía no conectó un servicio de dictado. El dictado por voz es opcional: puede seguir escribiendo la historia clínica a mano.» con el botón «Conectar servicio de IA».
  - `conectada`: «Servicio de dictado conectado» con el nombre del proveedor tal como lo devuelve la API y acciones «Probar conexión», «Reemplazar clave» y «Desconectar».
  - `requiere_reconexion`: «La conexión necesita atención. Revise la clave o vuelva a conectar el servicio.» sin exponer el motivo técnico crudo.
  - Error: «No pudimos guardar la configuración. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
- **Acciones y feedback:** desconectar pide confirmación porque el dictado deja de funcionar: «Si desconecta el servicio, no podrá dictar hasta conectarlo de nuevo. La escritura manual sigue disponible.» El aviso de costo es neutral: «El servicio de dictado lo contrata usted directamente con el proveedor. El Colegio no cobra ni paga esta suscripción.»
- **Responsive:** una columna en mobile; tarjeta acotada en lg.
- **Caché:** Sin caché; `private, no-store`.

### Botón de dictado en la entrada de la historia clínica

- **Ruta y grupo:** dentro de `/profesional/mis-pacientes/[historiaId]`, en el formulario de la entrada o encuentro de la etapa 4, grupo `(profesional)` (propuesta).
- **Propósito:** iniciar y detener el dictado de la nota clínica durante o después del encuentro.
- **Quién:** `profesional` propietario de la historia.
- **Componentes:** botón «Dictar» de 48px con ícono y texto, indicador de estado de grabación, `Textarea` de la nota (camino manual siempre visible), aviso de consentimiento.
- **Datos:** la transcripción llega como borrador por el flujo que defina la spec final del backend. La captura de audio usa el micrófono del dispositivo con el permiso del navegador; el audio no se guarda en el navegador ni en archivos locales.
- **Estados:**
  - Sin conexión configurada: el botón «Dictar» no aparece o aparece deshabilitado con la explicación «Para dictar, primero conecte su servicio de IA desde Integraciones.» con enlace a la configuración. Nunca bloquea la escritura manual.
  - Sin consentimiento del paciente: «Antes de dictar hace falta el consentimiento del paciente para que su voz sea procesada por el servicio de IA.» según lo que cierre PA-7.2; no se envía audio.
  - Escuchando: indicador persistente «Escuchando — toque para detener» con texto y cambio visual no dependiente del color, visible en todo momento mientras se graba; se anuncia por `aria-live`.
  - Procesando: «Procesando el dictado…» sin bloquear el resto de la pantalla ni otras historias.
  - Error de IA: «El servicio de dictado no respondió. Su texto no se perdió: puede escribir la entrada a mano o intentar dictar de nuevo.» con «Reintentar». La historia existente no cambia.
  - Sin permiso de micrófono: «El navegador no tiene permiso para usar el micrófono. Puede escribir la entrada a mano.» con los pasos para habilitarlo, sin presionar al usuario.
- **Acciones y feedback:** el dictado es siempre una acción explícita del profesional; no hay escucha automática al abrir la pantalla. Detener el dictado cierra el micrófono de inmediato y el indicador desaparece.
- **Responsive:** botón alcanzable con el pulgar en mobile; el indicador de grabación queda visible sin tapar el texto.
- **Caché:** Sin caché; `no-store`. Nada de audio, transcripciones ni datos clínicos en la URL, el título de la pestaña ni la navegación.

### Revisión del borrador antes de guardar

- **Ruta y grupo:** mismo contexto de la entrada de la historia clínica (propuesta).
- **Propósito:** que el profesional lea, edite y confirme o descarte la transcripción antes de que forme parte del borrador clínico.
- **Quién:** `profesional` propietario de la historia.
- **Componentes:** `Textarea` editable precargado con el texto dictado, distinción visual y textual «Borrador de dictado sin confirmar», botones «Usar texto» y «Descartar dictado», `AlertDialog` para el descarte.
- **Datos:** borrador de dictado según la spec final del backend. El texto confirmado entra por el flujo normal de la etapa 4 (la entrada o encuentro en borrador, con las mismas validaciones, autoría, firma y cierre que una entrada escrita a mano).
- **Estados:**
  - Borrador pendiente: «Este texto salió del dictado. Revíselo completo antes de usarlo: puede tener errores.» con el texto editable.
  - Confirmado: «Texto agregado a la entrada.» y el contenido queda como cualquier texto escrito a mano.
  - Descartado: «Dictado descartado. No quedó en la historia.» sin conservar el texto en pantalla.
  - Error al confirmar: «No pudimos guardar el texto. Conserve lo escrito e intente de nuevo.» sin perder el contenido del `Textarea`.
- **Acciones y feedback:** no hay un botón de «guardar sin leer» ni confirmación automática por tiempo. Descartar pide confirmación porque el texto se pierde. La entrada cerrada sigue las reglas de la etapa 4: no se edita ni se borra; cualquier corrección es una entrada nueva.
- **Responsive:** el texto de revisión ocupa el ancho de lectura en todos los tamaños.
- **Caché:** Sin caché; `no-store`.

## 7. Historias de usuario preliminares

Historias orientativas, sin tests e2e asignados: los tests y locators finales se escriben al aprobar la etapa. Datos ficticios: paciente `Ana Ejemplo`, documento `00000000`.

### H-7.1 — conectar el servicio de IA propio

- **Dado** un profesional autenticado sin integración configurada
- **Cuando** abre `/profesional/integraciones` y completa la conexión de un servicio soportado con `getByRole('button', { name: 'Conectar servicio de IA' })`.
- **Entonces** ve «Servicio de dictado conectado» con el estado en texto.
- **Y** la clave cargada nunca se muestra en pantalla ni en el HTML.

### H-7.2 — cada profesional solo ve su propia conexión

- **Dado** el profesional A configuró su integración
- **Cuando** el profesional B abre su propia pantalla de integraciones.
- **Entonces** ve el estado «sin conexión» de su propia cuenta y nunca el estado, el proveedor ni errores de la integración de A.

### H-7.3 — dictar produce un borrador revisable

- **Dado** un profesional con integración conectada, una historia propia de `Ana Ejemplo` y consentimiento válido según PA-7.2
- **Cuando** inicia el dictado con `getByRole('button', { name: 'Dictar' })`, habla y detiene.
- **Entonces** ve el texto transcrito en el `Textarea` marcado como «Borrador de dictado sin confirmar».
- **Y** la historia oficial no cambia todavía: ninguna entrada queda guardada por el solo hecho de dictar.

### H-7.4 — confirmar incorpora el texto revisado

- **Dado** un borrador de dictado en pantalla
- **Cuando** el profesional lo lee completo, corrige una palabra y confirma con `getByRole('button', { name: 'Usar texto' })`.
- **Entonces** el texto corregido pasa a la entrada en borrador de la etapa 4 con autoría del profesional.
- **Y** al cerrar la entrada queda sujeto a la misma inmutabilidad que una entrada escrita a mano.

### H-7.5 — nada entra a la historia sin confirmación humana

- **Dado** una transcripción recibida del servicio de IA
- **Cuando** el profesional no confirma el borrador (sale de la pantalla o no toca «Usar texto»).
- **Entonces** no existe ninguna entrada clínica derivada de esa transcripción.
- **Y** ningún proceso automático la convierte en nota, diagnóstico, código CIE-10 ni procedimiento.

### H-7.6 — descartar el borrador

- **Dado** un borrador de dictado incorrecto
- **Cuando** el profesional elige `getByRole('button', { name: 'Descartar dictado' })` y confirma en el diálogo.
- **Entonces** el texto se quita de la pantalla y no forma parte de la historia.
- **Y** el `Textarea` queda listo para escribir a mano o dictar de nuevo.

### H-7.7 — sin consentimiento no se envía audio

- **Dado** una historia sin el consentimiento requerido por PA-7.2
- **Cuando** el profesional intenta iniciar el dictado.
- **Entonces** ve el aviso de consentimiento faltante y el micrófono no se activa.
- **Y** la escritura manual sigue disponible sin cambios.

### H-7.8 — sin conexión configurada el dictado no bloquea nada

- **Dado** un profesional sin integración de IA
- **Cuando** abre una historia propia para escribir una entrada.
- **Entonces** ve la explicación «Para dictar, primero conecte su servicio de IA desde Integraciones.» junto al dictado deshabilitado.
- **Y** el `Textarea` manual funciona igual que en la etapa 4.

### H-7.9 — falla del servicio de IA durante el dictado

- **Dado** un dictado en curso o en procesamiento
- **Cuando** el servicio responde con error.
- **Entonces** ve «El servicio de dictado no respondió…» con «Reintentar», el indicador de grabación desaparece.
- **Y** la historia existente no se altera y lo ya escrito a mano se conserva en pantalla.

### H-7.10 — el estado de grabación siempre es visible

- **Dado** un dictado activo
- **Cuando** el profesional se desplaza por la pantalla o cambia de sección dentro de la historia.
- **Entonces** el indicador «Escuchando» permanece visible y detener el dictado siempre está al alcance.
- **Y** si abandona la historia, el dictado se detiene: no hay grabación en segundo plano.

## 8. Reglas visibles RN-7

- **RN-7.1.** El texto dictado nunca se guarda sin la confirmación humana del profesional. No hay inserción automática, por tiempo ni por cierre de pantalla.
- **RN-7.2.** La IA no es autora: en pantalla el autor de la entrada es siempre el profesional que revisa y firma según la etapa 4.
- **RN-7.3.** La transcripción no crea diagnósticos, códigos CIE-10, procedimientos ni afecciones por sí sola, y la interfaz no los sugiere.
- **RN-7.4.** La grabación es siempre una acción explícita y visible: no hay escucha al abrir la pantalla, en segundo plano ni oculta. El indicador «Escuchando» es persistente y no depende solo del color ni solo del sonido.
- **RN-7.5.** La escritura manual es el camino base y está siempre disponible, incluso con la IA conectada, desconectada o fallando.
- **RN-7.6.** La credencial del servicio no se muestra después de cargada: el campo es de solo escritura y reemplazarla no revela la anterior.
- **RN-7.7.** Cada profesional ve y opera solo su propia integración. Ninguna pantalla muestra integraciones de otros profesionales ni un estado institucional agregado.
- **RN-7.8.** La interfaz no muestra precios, planes ni condiciones comerciales del servicio de IA. El único texto sobre costo es neutral: la suscripción es del profesional con su proveedor.
- **RN-7.9.** Los mensajes de error de la IA se traducen a español claro sin detalles técnicos crudos ni identificadores del proveedor innecesarios.
- **RN-7.10.** Nada de audio, transcripciones ni datos clínicos aparece en la URL, el título de la pestaña, el historial de navegación ni capturas de la aplicación.
- **RN-7.11.** Si el consentimiento del paciente falta o fue revocado, el dictado no se habilita y se explica por qué; el registro del consentimiento sigue lo que cierre PA-7.2 y la etapa 4.
- **RN-7.12.** La interfaz no ofrece reproducir ni descargar audio: la propuesta del backend es no retener el audio una vez transcrito, y el sistema no se usa como archivo de grabaciones.

## 9. Accesibilidad

- El botón «Dictar» es operable con teclado y tiene nombre accesible con su estado («Dictar», «Detener dictado»).
- Los cambios de estado («Escuchando», «Procesando el dictado», «Borrador listo para revisar», error) se anuncian por una región `aria-live="polite"` sin mover el foco.
- El indicador de grabación no depende solo del color ni de una animación: lleva texto visible. Con `prefers-reduced-motion` no hay pulsos.
- Detener el dictado está siempre al alcance con un solo control; no se exige mantener presionado ni gestos.
- El dictado es una ayuda opcional: la entrada completa se puede escribir con teclado o lector de pantalla sin usar la voz, y esa alternativa nunca se degrada.
- El borrador de revisión es un `Textarea` común con `Label` visible, editable con cualquier tecnología de asistencia.
- La configuración de la integración es de a un paso por pantalla, en español claro y trato de usted, sin jerga técnica del proveedor.

## 10. Seguridad y privacidad en la interfaz

- El audio viaja del navegador al servidor por el flujo seguro que defina el backend; las credenciales del profesional nunca pasan al navegador y la interfaz nunca llama directo al proveedor de IA.
- El navegador no conserva el audio: no se guarda en almacenamiento local, archivos ni caché. La propuesta del backend es no retenerlo una vez transcrito; si el proveedor exige una copia temporal, es invisible para la interfaz y nunca reproducible desde ella.
- El permiso de micrófono se pide solo al iniciar el primer dictado, con explicación previa, y se respeta la negativa sin insistir.
- Pantallas `private, no-store`; sin prefetch del detalle de historias.
- Nada de audio, transcripciones, borradores ni estados de dictado va a analítica, logs del navegador ni títulos de pestaña.
- El borrador sin confirmar es dato sensible mientras exista: la pantalla lo trata con las mismas reglas que el resto de la historia clínica de la etapa 4.
- La interfaz no muestra qué servicio usa otro profesional ni expone la existencia de integraciones ajenas.

## 11. Endpoints del backend que consumiría

La spec del backend de la etapa 7 **no define endpoints todavía**: es una etapa planificada sin contrato. No se inventan rutas aquí. Como orientación, la spec final del backend deberá cubrir:

- conectar, consultar estado, reconectar, rotar credenciales y desconectar la integración de IA propia;
- iniciar y finalizar un dictado asociado a una historia propia y, cuando corresponda, a un encuentro en borrador;
- entregar la transcripción como borrador y registrar revisión, confirmación o descarte;
- señalar el consentimiento del paciente según PA-7.2.

El texto confirmado entra por el flujo ya especificado de la etapa 4: `POST /v1/historias-clinicas/{historiaId}/entradas` (`createEntrada`) o el equivalente de encuentros que resulte de la implementación de esa etapa. Esta etapa no agrega una puerta trasera de inserción clínica.

## 12. Requisitos no funcionales preliminares

| Requisito      | Objetivo preliminar                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| Disponibilidad | La carga manual sigue disponible aunque el proveedor de IA falle; la pantalla nunca queda bloqueada    |
| Latencia       | Sin meta hasta conocer el proveedor; el procesamiento no congela la pantalla ni otras historias        |
| Privacidad     | `no-store` en todo; sin audio en el navegador después de enviado; sin datos clínicos en telemetría     |
| Rendimiento    | La captura de audio no agrega dependencias pesadas al resto de la app; carga diferida de lo específico |
| Compatibilidad | No rompe el flujo de entradas de la etapa 4: sin IA la pantalla funciona igual                         |

## 13. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. Etapa 4 implementada y verificada, con el flujo de entradas o encuentros funcionando.
3. PA-7.1 cerrada: servicio o servicios soportados, capacidades, credenciales y evaluación contractual y de privacidad del proveedor.
4. PA-7.2 cerrada: consentimiento del paciente, texto, canal, evidencia y revocación.
5. La spec del backend define el contrato completo.
6. Una spec completa del frontend con pantallas finales, historias verificables y tareas, escrita en ese momento.

## 14. Fuera de alcance

- Cualquier pantalla, ruta, componente, fixture o test antes de la aprobación.
- Selección del servicio de IA y su integración técnica.
- Diagnóstico, resumen clínico automatizado, codificación CIE-10 automática o sugerencias de tratamiento.
- Acceso del paciente a audio o transcripciones desde este frontend.
- Reproducción, descarga o archivo de grabaciones.
- Contratos, montos, suscripciones o condiciones comerciales.

## 15. Preguntas abiertas

- **PA-7.1** — servicio de IA para el dictado: qué servicio o servicios se soportan, tipo de credencial, retención y ubicación de datos del proveedor. La existencia de costo se registra solo como «requiere un servicio pago, a definir por separado». Ver la spec del backend.
- **PA-7.2** — consentimiento del paciente para el dictado y la transcripción con IA: texto, alcance, canal, evidencia y revocación. Ver la spec del backend.
- Abierta además: cómo se muestra en pantalla el estado del consentimiento del paciente dentro de la historia (depende de PA-7.2 y de la implementación de la etapa 4).

## 16. Tareas preliminares

| Tarea  | Trabajo                                                                  | Terminado cuando                                                             |
| ------ | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| T-7.01 | Esperar cierre de PA-7.1 y PA-7.2 y contrato del backend                 | Existe contrato aprobado y las preguntas quedan resueltas                    |
| T-7.02 | Escribir la spec final del frontend con pantallas, historias y tests     | Spec actualizada con criterios verificables                                  |
| T-7.03 | Construir la configuración de la integración en la zona del profesional  | H-7.1 y H-7.2 pasan con API simulada y datos ficticios                       |
| T-7.04 | Construir el botón de dictado y sus estados en la entrada de la historia | H-7.3, H-7.7, H-7.8, H-7.9 y H-7.10 pasan                                    |
| T-7.05 | Construir la revisión, edición, confirmación y descarte del borrador     | H-7.4, H-7.5 y H-7.6 pasan                                                   |
| T-7.06 | Verificar accesibilidad y privacidad de la captura y los anuncios        | axe y pruebas de teclado/lector pasan; no hay audio ni clínica en telemetría |

No se inician T-7.03 a T-7.06 antes de la aprobación de la etapa.
