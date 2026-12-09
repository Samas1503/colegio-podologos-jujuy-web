# Backlog

Trabajo que sale de los criterios de aceptación y de las specs. Nada de esto está hecho. El detalle implementable está en [docs/specs/](specs/README.md). Lo marcado como referencia espera la respuesta de [preguntas abiertas](preguntas-abiertas.md) antes de tratarse como alcance firme.

## Etapa 1

- [ ] Ingreso con cuenta y contraseña para los roles del panel.
- [ ] Un legajo por matriculado, con el estado de habilitación.
- [ ] Carga de las planillas del Colegio y lista de datos contradictorios para revisar con ellos.
- [ ] Por legajo: documentación presentada y faltante.
- [ ] Listado de quienes no presentaron.
- [ ] QR de la credencial que abre `/verificar/[token]` con un token opaco.
- [ ] Verificación pública: solo nombre, matrícula, habilitación y Colegio.
- [ ] El profesional matriculado consulta su legajo y su credencial, con el permiso que se defina.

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

## Etapa 3

- [ ] Padrón público solo de habilitados, igual al estado del legajo.
- [ ] Páginas de autoridades y de legislación, con el material del Colegio.
- [ ] Alta y edición de cursos y eventos por secretaría o presidencia, sin ayuda técnica.
- [ ] Las capacitaciones se entienden como abiertas a otras provincias.
- [ ] Decidir si esto reemplaza al Google Sites.

## Etapa 4

- [ ] El profesional crea y consulta la historia de sus pacientes.
- [ ] La ficha gráfica guarda la zona afectada dentro de la historia.
- [ ] Otro profesional no puede abrir esa historia.
- [ ] A confirmar: foto y teléfono como identificadores.
- [ ] A confirmar: cuáles son las zonas del pie.

## Etapa 5

- [ ] Tesorería registra ingresos y gastos.
- [ ] Tesorería consulta el estado de los fondos.
- [ ] Prueba de aceptación con datos reales, fuera del repositorio.
- [ ] A confirmar: el detalle de conceptos y quién más puede ver la pantalla.

## Etapa 6 (planificada)

No iniciar hasta su aprobación (~1 año después de la puesta en marcha). No hay tareas abiertas.

- [ ] Tesorería consulta el estado de cuota de cada matriculado y su auditoría. Ver [etapa 6](etapas/06-cuotas-y-auditoria.md).
