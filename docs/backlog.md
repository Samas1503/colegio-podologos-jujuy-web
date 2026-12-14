# Backlog

Trabajo que sale de los criterios de aceptación y de las specs. Nada de esto está hecho. El detalle implementable está en [docs/specs/](specs/README.md). Lo marcado como referencia espera la respuesta de [preguntas abiertas](preguntas-abiertas.md) antes de tratarse como alcance firme.

## Etapa 0

- [ ] Ingreso con cuenta de Google del matriculado, con usuario automático al aprobar el legajo (reunión 2026-12-13, [ADR 0007](adr/0007-ingreso-con-cuenta-de-google.md)).
- [ ] Aviso de credenciales de prueba hasta que el Colegio tenga dominio propio (reunión 2026-12-13, [ADR 0008](adr/0008-credenciales-de-prueba-hasta-el-dominio-propio.md)).

## Etapa 1

- [ ] Ingreso con cuenta de Google para los roles del panel y el profesional (la contraseña la maneja el proveedor de identidad, no este sitio).
- [ ] Un legajo por matriculado, con el estado de habilitación.
- [ ] Carga de las planillas del Colegio y lista de datos contradictorios para revisar con ellos.
- [ ] Por legajo: documentación presentada y faltante.
- [ ] Listado de quienes no presentaron.
- [ ] QR de la credencial que abre `/verificar/[token]` con un token opaco.
- [ ] Verificación pública: solo nombre, matrícula, habilitación y Colegio.
- [ ] El profesional matriculado consulta su legajo y su credencial, con el permiso que se defina.
- [ ] Circuito de los 15 documentos requeridos: el profesional presenta con respaldo digital; presidencia o secretaría aprueba, observa o rechaza con motivo; el profesional ve el estado y corrige lo observado (reunión 2026-12-13).
- [ ] La emisión de la credencial se bloquea si falta aprobar un documento obligatorio, con la lista de faltantes a la vista.
- [ ] Validación de cursos y especializaciones contra su respaldo digital.
- [ ] Panel de inicio de presidencia y secretaría: registrados, habilitados, pendientes y bandeja de documentación faltante (reunión 2026-12-13).
- [ ] Exportación CSV de legajos para presidencia y secretaría, auditada (reunión 2026-12-13).
- [ ] A confirmar: la lista exacta de los 15 documentos y cuáles son obligatorios (PA-1.13).

## Etapa 2

- [ ] Reserva con DNI sobre días y horarios libres.
- [ ] Rechazo del segundo turno en el mismo horario.
- [ ] Vista rápida del profesional: fecha y quién reservó, usable en el teléfono.
- [ ] WhatsApp el día anterior.
- [ ] El turno queda en el Google Calendar configurado.
- [ ] Chatbot de WhatsApp para solicitar turnos.
- [ ] Referencia: elección de profesional y de prestación con duración.
- [ ] Referencia: tira de días y horarios en mañana y tarde; se actualiza por sondeo y el 409 decide, con canal propio solo si se define PA-2.4.
- [ ] Referencia: confirmar, reprogramar y cancelar, con aviso al profesional.
- [ ] Referencia: horarios, bloqueos y reintento del recordatorio.
- [ ] No mostrar el próximo turno por DNI, porque RN-2.7 del backend lo rechaza por enumeración.
- [ ] El profesional configura sus tipos de turno y duraciones (reunión 2026-12-13); la primera visita es más larga y la agenda la marca.
- [ ] Validación del paciente con código único de acceso y OTP (reunión 2026-12-13); quién valida manualmente queda en PA-2.12.
- [ ] Portal del paciente con acceso por DNI y código, sin crear cuenta con contraseña.

## Etapa 3

- [ ] Padrón público solo de habilitados, igual al estado del legajo.
- [ ] Páginas de autoridades y de legislación, con el material del Colegio.
- [ ] Alta y edición de cursos y eventos por secretaría o presidencia, sin ayuda técnica.
- [ ] Las capacitaciones se entienden como abiertas a otras provincias.
- [ ] Decidir si esto reemplaza al Google Sites.
- [ ] Solicitud pública de matriculación para recién egresados, con bandeja de presidencia y secretaría; aprobar crea el legajo (reunión 2026-12-13).
- [ ] Quejas y sugerencias de los matriculados, visibles solo para directivos (reunión 2026-12-13); qué roles y quién puede enviarlas queda en PA-3.15 y PA-3.16.
- [ ] Aviso de información pública con el número de ley cuando el Colegio lo confirme (PA-3.13); mientras tanto no se muestra ningún número.

## Etapa 4

- [ ] El profesional crea y consulta la historia de sus pacientes.
- [ ] La ficha gráfica guarda la zona afectada dentro de la historia.
- [ ] Otro profesional no puede abrir esa historia.
- [ ] A confirmar: foto y teléfono como identificadores.
- [ ] A confirmar: cuáles son las zonas del pie.
- [ ] Historia clínica genérica configurable por plantillas versionadas, con el Colegio de Jujuy como primera instancia configurada.
- [ ] Clasificación de diabetes estructurada del paciente (reunión 2026-12-13); cómo se registra queda en PA-4.11.
- [ ] Diagnóstico CIE-10 obligatorio para cerrar el encuentro, con error claro si falta.
- [ ] La historia se crea o reutiliza al iniciar la atención de un turno, sin duplicar (reunión 2026-12-13).
- [ ] Simulador 3D del pie con capas CIE-10 y código interno; el paciente nunca ve el código interno.
- [ ] A confirmar: descripciones de afecciones por los expertos matriculados (PA-4.12).

## Etapa 5

- [ ] Tesorería registra ingresos y gastos.
- [ ] Tesorería consulta el estado de los fondos.
- [ ] Tesorería consulta el estado de cuota de cada matriculado.
- [ ] Prueba de aceptación con datos reales, fuera del repositorio.
- [ ] A confirmar: el detalle de conceptos y quién más puede ver la pantalla.

## Etapas futuras (posteriores a la 6, solo plan)

- [ ] Etapa 7: dictado por voz de la historia clínica con la IA propia de cada profesional; el costo del servicio es aparte, a definir.
- [ ] Etapa 8: simulador 3D ampliado al resto del cuerpo, con correlaciones curadas por expertos.
- [ ] Etapa 9: especialidades en los perfiles, cuando la presidencia envíe la lista completa (PA-9.1).
