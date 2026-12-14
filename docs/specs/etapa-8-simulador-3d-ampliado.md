# Etapa 8 — Simulador 3D ampliado: impacto en el resto del cuerpo

> **Planificada — no implementar hasta su aprobación. Etapa futura posterior a la etapa 6.**

Estado: planificada, sin implementar. Fecha: 2026-12-14.

Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-8-simulador-3d-ampliado.md). Referencias: [reunión del 2026-12-13](../referencias/reunion-2026-12-13.md), [etapa 4 — historia clínica](etapa-4-historia-clinica.md), [anexo A — mapa corporal interactivo y afecciones](etapa-4-anexo-mapa-corporal-y-afecciones.md), [anexo C — código interno de afecciones](etapa-4-anexo-c-codigo-interno-afecciones.md).

## 1. Qué es esta etapa

La reunión del 2026-12-13 dejó como función futura ampliar el simulador 3D del pie del [anexo A de la etapa 4](etapa-4-anexo-mapa-corporal-y-afecciones.md) hacia un modelo de **cuerpo completo**. La finalidad es mostrar al profesional el posible impacto de las afecciones del pie en el resto del cuerpo. El ejemplo mencionado fue la relación entre una mala pisada y la columna; es solo un ejemplo de la conversación, no una correlación clínica ya validada ni un catálogo definido.

La etapa 8 es una herramienta **educativa y de apoyo clínico** dentro de la app del profesional. No diagnostica, no calcula probabilidades, no sugiere conductas y no reemplaza el criterio profesional. Toda correlación visible es contenido curado por profesionales expertos, con su fuente. PA-8.1 queda para definir esas fuentes clínicas y el proceso de validación, incluida la **reunión prevista con podólogos matriculados expertos**, que aportarán las descripciones de afecciones. Esa reunión se coordina con PA-4.12 del backend (descripciones de afecciones de la etapa 4): no se mantienen dos versiones contradictorias del contenido.

Este documento es solo un plan de pantallas. No hay modelos 3D, mallas, catálogos de zonas corporales, correlaciones, fixtures ni tests que construir ahora. Las reglas de curación, versionado y contrato viven en la spec del backend.

## 2. Objetivo previsto

Cuando se apruebe, permitir que el profesional explore en un modelo 3D de cuerpo completo las correlaciones curadas entre afecciones o zonas del pie y sus posibles impactos en otras zonas corporales, partiendo del mapa 3D del pie ya especificado en el anexo A.

La visualización ayuda a explicar y documentar la lectura profesional. No escribe nada por sí sola en la historia clínica y nunca muestra al paciente el código interno de afecciones del Colegio.

## 3. Alcance funcional previsto

| Dentro previsto                                                                           | Fuera previsto                                                                  | Estado                         |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------ |
| Modelo 3D de cuerpo completo como extensión del mapa del pie                              | Definir ahora la anatomía completa, las zonas finales o las mallas 3D           | Se define al aprobar           |
| Vista por capas del cuerpo (por ejemplo piel, musculatura, esqueleto; conjunto a definir) | Fijar ahora las capas ni su nivel de detalle anatómico                          | Se define al aprobar           |
| Correlaciones curadas con explicación y fuente visible para el profesional                | Inferencias automáticas, puntajes, probabilidades o diagnóstico automatizado    | Prohibido                      |
| Capa educativa genérica y capa contextual sobre las afecciones registradas en la historia | Escritura automática de afecciones, diagnósticos, procedimientos o derivaciones | Prohibido                      |
| Alternativa accesible completa en texto (lista equivalente)                               | Una experiencia solo visual o solo con gestos                                   | Prohibido                      |
| Uso solo por el profesional, dentro de su zona o de una historia propia                   | Acceso del paciente, del panel o del público                                    | Fuera                          |
| Validación del contenido con la reunión de matriculados expertos                          | Cargar correlaciones sin fuente ni validación                                   | PA-8.1, coordinada con PA-4.12 |

## 4. Dependencias y orden

1. La [etapa 4](etapa-4-historia-clinica.md) tiene que estar implementada: historia clínica, afecciones CIE-10 y registro por zonas.
2. El [anexo A](etapa-4-anexo-mapa-corporal-y-afecciones.md) tiene que estar funcionando: el simulador 3D del pie, su sistema de marcadores, su lista equivalente accesible y sus vistas.
3. Esta etapa queda después de la etapa 6 por decisión de la reunión, aunque su dependencia funcional directa es la etapa 4.
4. PA-8.1 tiene que estar cerrada antes de mostrar correlaciones reales: fuentes clínicas, validación por expertos y proceso editorial.

## 5. Roles y acceso previsto

La etapa 8 **no agrega permisos nuevos** según la interfaz común del backend: el acceso contextual usa los permisos existentes de la etapa 4. En pantalla:

| Rol                                      | Acceso previsto                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| `profesional`                            | Usa el simulador ampliado; la capa contextual solo dentro de historias propias |
| `presidencia`, `secretaria`, `tesoreria` | Sin acceso: el panel no muestra el simulador ni enlaces hacia él               |
| `paciente`                               | Sin acceso; además nunca ve el código interno de afecciones                    |
| público                                  | Sin acceso                                                                     |

La curación del contenido es un proceso editorial y clínico controlado fuera de la interfaz del profesional. Esta etapa no crea pantallas para que usuarios carguen correlaciones.

## 6. Pantallas planificadas (propuestas)

Ninguna pantalla se construye ahora. Las rutas y componentes son propuestas y se confirman en la spec final. Se reutilizan las decisiones del anexo A: three.js con carga diferida, paleta del Colegio, objetivos táctiles, lista equivalente y respaldo sin WebGL.

### Simulador de cuerpo completo — capa educativa

- **Ruta y grupo:** dentro de la zona del profesional (propuesta: sección del mapa en `/profesional/mis-pacientes/[historiaId]` o una entrada propia de la zona; se define en la spec final).
- **Propósito:** explorar correlaciones curadas entre afecciones o zonas del pie y el resto del cuerpo, sin contexto de paciente.
- **Quién:** `profesional`.
- **Componentes:** extensión de `MapaCorporal3D` a cuerpo completo, `ControlesCamara` con vistas predefinidas, selector de capas del cuerpo, `PanelCorrelacion` con explicación y fuente, `LeyendaCorporal`, lista equivalente de correlaciones.
- **Datos:** catálogo curado de correlaciones y zonas de cuerpo completo (conceptual; la spec final del backend define el contrato). Sin datos de pacientes en esta capa.
- **Estados:**
  - Cargando: skeleton con la forma del escenario y del panel de correlación; no un spinner solo.
  - Vacío: «Todavía no hay correlaciones publicadas para esta zona.»
  - Error: «No pudimos cargar el simulador. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin WebGL: la vista de lista equivalente se activa sola con el mismo contenido, como en el anexo A.
  - Éxito: el modelo muestra las zonas de impacto curadas y el panel muestra la explicación con su fuente y la versión del contenido.
- **Acciones y feedback:** explorar es solo lectura. Los textos son cuidados: «correlación documentada» o «posible impacto informado por la fuente», nunca «diagnóstico» ni certeza clínica automática.
- **Responsive:** misma tabla del anexo A: escritorio con columna lateral, tableta lado a lado, móvil con escenario acotado y panel como hoja inferior.
- **Caché:** el catálogo curado no contiene datos personales; su caché se define en la spec final. La capa contextual es `no-store` siempre.

### Simulador de cuerpo completo — capa contextual de la historia

- **Ruta y grupo:** dentro de `/profesional/mis-pacientes/[historiaId]`, integrado al mapa de afecciones de la historia (propuesta).
- **Propósito:** resaltar en el cuerpo completo las correlaciones curadas relacionadas con las afecciones ya registradas del paciente, como material de apoyo para la lectura profesional.
- **Quién:** `profesional` propietario de la historia.
- **Componentes:** los mismos de la capa educativa, más el resaltado de correlaciones por contexto y el enlace de vuelta a la afección en el mapa del pie.
- **Datos:** afecciones de la historia por el contrato de la etapa 4 y correlaciones curadas (conceptual). Nada se escribe en la historia desde el simulador.
- **Estados:**
  - Sin afecciones registradas: «Todavía no hay afecciones registradas en esta historia para contextualizar el cuerpo completo.» con la capa educativa disponible.
  - Error de la capa 3D o del catálogo: la historia clínica sigue usable completa; el simulador muestra el aviso y la lista equivalente.
  - Historia ajena: 404 uniforme como en la etapa 4; no se revela existencia.
- **Acciones y feedback:** si el profesional decide registrar una observación, derivación o evolución, lo hace por los flujos de la etapa 4 con su criterio y autoría. No hay botón de «insertar correlación» en la historia: si alguna vez se pide, es una acción manual explícita y una extensión nueva de esta spec.
- **Caché:** `private, no-store`. Nada de contenido clínico en la URL, el título de la pestaña ni la navegación.

### Vista por capas del cuerpo

- **Propósito:** mostrar el cuerpo completo por capas anatómicas para ubicar el impacto (conjunto de capas a definir al aprobar la etapa; no se inventa anatomía ahora).
- **Componentes:** selector de capas operable por teclado, con nombre accesible por capa y estado visible en texto.
- **Regla:** la vista por capas es una ayuda visual opcional; toda la información de las correlaciones está también en la lista equivalente en texto.

## 7. Historias de usuario preliminares

Historias orientativas, sin tests e2e asignados: los tests y locators finales se escriben al aprobar la etapa. Datos ficticios: paciente `Ana Ejemplo`, documento `00000000`.

### H-8.1 — abrir el simulador ampliado desde una historia propia

- **Dado** un profesional autenticado con una historia propia de `Ana Ejemplo` y afecciones registradas
- **Cuando** abre el simulador ampliado desde esa historia.
- **Entonces** ve el modelo de cuerpo completo con las correlaciones curadas relacionadas con el contexto.
- **Y** ningún dato clínico aparece en la URL ni en el título de la pestaña.

### H-8.2 — explorar sin escribir

- **Dado** un profesional autenticado en la capa educativa
- **Cuando** selecciona una zona del pie y recorre el cuerpo completo.
- **Entonces** ve los impactos corporales curados con explicación y fuente.
- **Y** no se crea ni modifica ninguna entrada, afección, diagnóstico o derivación: la historia no cambia.

### H-8.3 — fuente visible en cada correlación

- **Dado** una correlación vigente en pantalla
- **Cuando** el profesional abre su detalle.
- **Entonces** ve la explicación, la fuente clínica, la versión del contenido y el alcance de la afirmación.
- **Y** la interfaz nunca la presenta como diagnóstico del paciente.

### H-8.4 — sin diagnóstico automático

- **Dado** una historia con una afección registrada en el pie
- **Cuando** el simulador contextualiza esa afección.
- **Entonces** muestra solo las correlaciones curadas aplicables como material de apoyo.
- **Y** no calcula enfermedades, probabilidades, severidad nueva ni conducta clínica, y ninguna pantalla lo sugiere.

### H-8.5 — acceso restringido al profesional tratante

- **Dado** una historia del profesional A
- **Cuando** el profesional B intenta abrir el simulador contextual de esa historia.
- **Entonces** recibe el mismo 404 uniforme de la etapa 4.
- **Y cuando** un rol del panel intenta abrir cualquier ruta del simulador, **entonces** ve la pantalla de sin permiso sin contenido.

### H-8.6 — la lista equivalente cubre todo el contenido

- **Dado** un profesional que navega con lector de pantalla o sin WebGL
- **Cuando** activa «Ver como lista» o el navegador no soporta WebGL.
- **Entonces** accede a todas las correlaciones, capas, explicaciones y fuentes en texto.
- **Y** la información textual equivale a la visual: no hay contenido que solo exista en el modelo 3D.

### H-8.7 — el código interno nunca aparece fuera de la app del profesional

- **Dado** cualquier vista del simulador o material derivado que alguna vez se muestre al paciente
- **Cuando** se muestran afecciones o marcadores.
- **Entonces** nunca aparece el código interno de afecciones del Colegio ni su simbología interna.

### H-8.8 — la historia sigue usable si el simulador falla

- **Dado** una historia propia abierta
- **Cuando** la capa 3D o el catálogo de correlaciones falla.
- **Entonces** la historia clínica, las entradas y el mapa del pie de la etapa 4 siguen funcionando.
- **Y** el aviso de error es claro y ofrece «Reintentar» sin perder trabajo.

## 8. Reglas visibles RN-8

- **RN-8.1.** El simulador es apoyo educativo y clínico: los textos visibles nunca usan la palabra «diagnóstico» para las correlaciones ni afirman certeza clínica automática.
- **RN-8.2.** Toda correlación visible muestra su explicación, su fuente y la versión del contenido. No se muestran afirmaciones sin fuente.
- **RN-8.3.** El simulador no escribe en la historia clínica: no hay inserción automática de correlaciones, afecciones, diagnósticos ni derivaciones.
- **RN-8.4.** La capa contextual sigue las reglas de la etapa 4: solo profesional tratante, 404 uniforme para historias ajenas y `no-store`.
- **RN-8.5.** La alternativa textual es completa: toda correlación, capa y fuente existe en la lista equivalente. El modelo 3D nunca es la única vía.
- **RN-8.6.** El código interno de afecciones del anexo C sigue siendo exclusivo de profesionales y nunca aparece en vistas del paciente o públicas.
- **RN-8.7.** No se inventan zonas corporales, capas ni equivalencias clínicas en la interfaz: solo se muestra lo que el catálogo validado devuelve. El ejemplo «columna» de la reunión no es todavía una zona catalogada.
- **RN-8.8.** Si una correlación fue retirada del catálogo, no se muestra como vigente; el contenido visible refleja la versión curada actual.
- **RN-8.9.** La interfaz no compara pacientes ni profesionales, no rankea afecciones y no muestra estadísticas clínicas inventadas.
- **RN-8.10.** El simulador degrada sin romper: si falla, la historia clínica y el mapa del pie siguen operativos.

## 9. Accesibilidad

- Se mantienen las decisiones del anexo A: interruptor «Ver como lista», respaldo automático sin WebGL, teclado completo, una sola región `aria-live="polite"`, `prefers-reduced-motion` sin transiciones de cámara y foco visible de 3px.
- El recorrido por zonas del cuerpo completo tiene orden lógico documentado y acceso directo por un selector «Ir a zona», sin exigir gestos de arrastre ni precisión.
- El selector de capas es operable con teclado y anuncia la capa activa en texto.
- Las explicaciones y fuentes son texto real (no texto incrustado en la malla 3D) y están en la lista equivalente.
- La tabla de zonas corporales y sus nombres accesibles se define con el catálogo al aprobar la etapa; no se improvisan nombres anatómicos en la interfaz.

## 10. Seguridad y privacidad en la interfaz

- La capa contextual usa datos clínicos del paciente: mismas reglas que la etapa 4, sin datos clínicos en URL, título de pestaña, navegación ni analítica.
- El catálogo curado de correlaciones no contiene datos personales, pero no se expone en el portal público: es una herramienta profesional.
- No se auditan ni registran en la interfaz gestos de cámara ni interacciones visuales; el acceso al contexto clínico lo audita el backend.
- Sin prefetch de datos contextuales; la carga del modelo 3D es diferida como en el anexo A.

## 11. Endpoints del backend que consumiría

La spec del backend de la etapa 8 **no define endpoints todavía**: es una etapa planificada sin contrato. No se inventan rutas aquí. Como orientación, la spec final del backend deberá cubrir:

- consulta del catálogo curado de correlaciones y de las zonas de cuerpo completo, con versión del contenido;
- contextualización con las afecciones de una historia propia, protegida con las mismas reglas de la etapa 4.

La lectura de afecciones usa el contrato ya especificado en el anexo A de la etapa 4 (`listAfecciones` y operaciones relacionadas). Esta etapa no agrega escrituras clínicas.

## 12. Requisitos no funcionales preliminares

| Requisito      | Objetivo preliminar                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Rendimiento    | El catálogo curado no bloquea la apertura de la historia; carga diferida del cuerpo completo como en el anexo A |
| Privacidad     | Capa contextual `no-store` y sin datos clínicos en telemetría                                                   |
| Trazabilidad   | Toda correlación visible puede reconstruirse por versión                                                        |
| Disponibilidad | La historia sigue usable si falla la capa 3D o el catálogo de correlaciones                                     |
| Accesibilidad  | Alternativa textual completa de correlaciones, capas y fuentes                                                  |
| Compatibilidad | No rompe el mapa del pie ni los contratos de la etapa 4                                                         |

## 13. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. Etapa 4 implementada, con el mapa 3D del pie del anexo A funcionando.
3. PA-8.1 cerrada: fuentes clínicas, metodología de validación y proceso editorial, incluida la **reunión con podólogos matriculados expertos** coordinada con PA-4.12 para las descripciones de afecciones.
4. Catálogo de zonas de cuerpo completo y conjunto de capas definidos y aprobados.
5. La spec del backend define el contrato completo.
6. Una spec completa del frontend con pantallas finales, historias verificables y tareas, escrita en ese momento.

## 14. Fuera de alcance

- Cualquier pantalla, modelo 3D, catálogo, fixture o test antes de la aprobación.
- Diagnóstico automatizado, machine learning, puntajes de riesgo o recomendaciones clínicas.
- Definición de la anatomía completa, las zonas corporales ni las capas.
- Acceso de pacientes o del público.
- Escritura automática en la historia clínica.
- Compra o licenciamiento de modelos 3D o fuentes externas; cualquier necesidad se evalúa al aprobar.

## 15. Preguntas abiertas

- **PA-8.1** — fuentes clínicas del impacto corporal: qué fuentes se aceptan, quiénes validan las correlaciones, cómo se versionan los cambios y cómo se coordina la reunión con podólogos matriculados expertos prevista también para PA-4.12. Ver la spec del backend.
- Abierta además: si el simulador ampliado tiene entrada propia en la navegación del profesional o vive solo dentro del contexto de la historia; se decide en la spec final.

## 16. Tareas preliminares

| Tarea  | Trabajo                                                                   | Terminado cuando                                                        |
| ------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| T-8.01 | Esperar cierre de PA-8.1 y la reunión de expertos coordinada con PA-4.12  | Hay una sola base de descripciones y correlaciones validadas            |
| T-8.02 | Esperar el catálogo de zonas de cuerpo completo y el contrato del backend | Catálogo y contrato aprobados                                           |
| T-8.03 | Escribir la spec final del frontend con pantallas, historias y tests      | Spec actualizada con criterios verificables                             |
| T-8.04 | Diseñar la extensión del mapa 3D a cuerpo completo y la vista por capas   | Diseño aprobado, con lista equivalente y sin lenguaje diagnóstico       |
| T-8.05 | Implementar la capa educativa con correlaciones curadas ficticias         | H-8.2, H-8.3 y H-8.6 pasan con API simulada y datos ficticios           |
| T-8.06 | Implementar la capa contextual dentro de la historia                      | H-8.1, H-8.4, H-8.5 y H-8.8 pasan                                       |
| T-8.07 | Verificar accesibilidad y privacidad                                      | axe, teclado, lector de pantalla y respaldo sin WebGL pasan; H-8.7 pasa |

No se inician T-8.04 a T-8.07 antes de la aprobación de la etapa.
