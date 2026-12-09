# Glosario

Términos del Colegio y de este repositorio. Si una palabra no está acá ni en la propuesta, no asumir el significado: dejarla en [preguntas abiertas](preguntas-abiertas.md).

## Del Colegio

**Colegio.** Colegio de Podólogos de la Provincia de Jujuy, creado en el marco de la Ley 5784/13.

**Matrícula.** Inscripción de un profesional en el Colegio. En la credencial se muestra destacada; no es el DNI ni el token del QR.

**Matriculado.** Podólogo inscripto en el Colegio. En la interfaz se lo nombra «profesional matriculado». Su código de rol es `profesional`, igual que en el backend; «matriculado» no es código de rol.

**Habilitado.** Matriculado que puede ejercer. Estar inscripto no alcanza: hubo personas inscriptas que ya no estaban habilitadas. El padrón público muestra solo habilitados.

**Legajo.** Expediente del matriculado: sus datos, la matrícula, el estado de habilitación y la documentación presentada o faltante. El acceso es restringido.

**Prontuario.** Documentación que el Colegio pide una vez por año.

**Comisión.** Comisión directiva. Qué puede ver cada integrante no está definido.

**Presidencia, secretaría, tesorería.** Autoridades con tareas distintas. Secretaría y presidencia actualizan el portal. Tesorería lleva legajos y, en la etapa 5, los fondos.

**Credencial.** Carné profesional, personal e intransferible, con un código QR. Hay un frente horizontal, un dorso y una versión vertical. La impresa no lleva DNI ni vencimiento; «Activo» ya no aplica y tampoco aplica ningún estado impreso. Sí lleva fecha de emisión y matrícula destacada. La habilitación vigente se consulta por QR.

**Padrón.** Listado público de profesionales habilitados. Tiene que coincidir con el estado del legajo.

**Turno.** Reserva de atención. La persona lo pide con el DNI, sobre días y horarios libres. No puede haber dos en el mismo horario.

**Prestación.** El servicio que se reserva, con una duración. Sale del video de referencia adaptado a podología. El Colegio todavía no pasó el catálogo.

**Ficha gráfica.** Dibujo de la zona afectada en el pie, en la línea de la ficha que usan los odontólogos. Las zonas concretas no están definidas.

**Historia clínica.** Registro digital del paciente, con la ficha gráfica. Solo la abre el profesional autorizado. En la reunión se pidió identificar al paciente con foto y teléfono.

**Cuota.** Aporte del matriculado al Colegio (etapa 5). No confundir con la comisión por uso de la etapa 6. En la etapa 5 se consulta su estado. Este repositorio no define montos.

**Geblix.** Programa de consultorio que hoy usan para agenda, recordatorios, chatbot e historia clínica. La etapa 2 lo reemplaza en la agenda. No se comunica con Google Calendar y por eso se superponen turnos.

## Del sistema

**Tenant.** Institución dentro de la API genérica. Este sitio es el tenant del Colegio de Jujuy. Otro colegio sería otro tenant, no otro frontend.

**Código de rol.** Los códigos del backend son `presidencia`, `secretaria`, `tesoreria`, `profesional` y `paciente`. Para la etapa 6 se planifican `administrador_institucion` (rol de tenant) y `administrador_plataforma` (rol de plataforma, fuera de las membresías). `paciente` no se usa en el frontend porque el paciente no inicia sesión; el público no tiene código. «Profesional matriculado» es la etiqueta visible del rol `profesional`. 2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.

**Route group.** Carpeta de Next.js entre paréntesis, como `(publico)`. Ordena el código y no cambia la URL.

**Design token.** Nombre estable de un valor visual. Por ejemplo, el verde `#0B5D3B` es el token de marca, no un color suelto en cada pantalla.

**Guardia de rol.** Lugar del código que va a exigir un rol. Hoy avisa y no bloquea.

**Proxy de rutas.** Archivo `src/proxy.ts` de Next.js 16. Reemplaza al antiguo middleware y marca las zonas protegidas. No es el proxy de stream.

**Proxy de stream.** Route handler del servidor de Next que reenvía SSE de la API sin exponer el token al navegador. Es distinto de `src/proxy.ts`.

**DNI.** Documento con el que el paciente se identifica para reservar. No es una cuenta ni habilita a consultar turnos ajenos.

**Verificación pública.** Página que responde nombre, matrícula, habilitación y Colegio para el token opaco del QR. No muestra el legajo.

**Tiempo real.** En afecciones, SSE a través del proxy de stream de Next con eventos mínimos y sondeo de respaldo. En disponibilidad de turnos, sondeo y rechazo final 409. Supabase Realtime no aplica; Supabase queda solo para Auth.

**ADR.** Architecture Decision Record. Decisión corta y fechada en `docs/adr/`.

**Administrador de plataforma.** Rol propuesto por el backend (código `administrador_plataforma`), fuera de las membresías de tenant y de la RLS por tenant. Consulta el reporte de comisión por uso entre instituciones y es el único que crea y edita contratos y facturas de plataforma de la etapa 6. Se identifica con roles en la base de datos, en una tabla de roles de plataforma sin tenant (backend). Hoy no existe.

**Comisión por uso.** Etapa 6, planificada. Suscripción de plataforma por asociado activo, cobrada a cada institución mediante un contrato semestral o anual y facturas mensuales con una línea por asociado activo del mes. Se cobra por Mercado Pago, con destino a la cuenta del responsable (integración a configurar luego). Es distinta de la cuota del Colegio (etapa 5). Sin valores en el repositorio.

**Usuario activo.** Para la comisión por uso (etapa 6), cada usuario que tiene acceso al sistema y está validado por la institución a la que pertenece. La validación del registro la hace el administrador de la institución (`administrador_institucion`, planificado) o el secretario/encargado (`secretaria`). Se cuenta dentro de la primera semana de cada mes.

**Administrador de la institución.** Rol de tenant planificado por el backend (código `administrador_institucion`). Valida el registro de los usuarios de su institución, junto con `secretaria`. También ve los contratos y las facturas de su institución, en solo lectura y auditado, y pide altas de socios que resuelve `administrador_plataforma`. Distinto de `administrador_plataforma`.

**Contrato de plataforma.** Etapa 6, planificada. Acuerdo semestral o anual entre el responsable y una institución, con el monto mensual por asociado como dato configurable. Presidencia, secretaría, tesorería y el administrador de la institución lo ven en solo lectura.

**Factura de plataforma.** Etapa 6, planificada. Factura mensual emitida bajo un contrato de plataforma, con una línea por cada asociado activo del mes. La institución la ve en solo lectura. Distinta de las cuotas del Colegio (etapa 5).

**Solicitud de alta de socio.** Etapa 6, planificada. Pedido de `administrador_institucion` para agregar un socio al sistema o al contrato, que `administrador_plataforma` aprueba o rechaza. Se puede enviar en cualquier momento y el socio obtiene acceso al aprobarse.

**Alta extraordinaria.** Etapa 6, planificada. Línea extra de la factura siguiente, de un mes completo, cuando una alta de socio se aprueba hasta el día de corte del contrato inclusive (día configurable en el backend, por defecto 15). Si se aprueba después, el socio se factura desde el conteo mensual siguiente.

**Socio activo.** Etapa 6, planificada. Socio de la institución con acceso al sistema, validación vigente y solicitud de alta de socio aprobada. Es lo que se cuenta y se factura.

**Personal administrativo.** Usuarios de una institución con roles de personal, por ejemplo `secretaria` o `tesoreria`, designados directamente por `administrador_institucion`, sin solicitud de alta ni aprobación de plataforma. No cuentan como socios activos ni se facturan, salvo que la persona también sea socia (2026-12-08).

**Código interno de afecciones.** Simbología propia del Colegio: 30 códigos numéricos con su ícono, que el profesional marca en el mapa del pie. Complementa al CIE-10. Solo para profesionales: el paciente y el público nunca lo ven (decisión del 2026-12-09). Ver el [anexo C de la etapa 4](specs/etapa-4-anexo-c-codigo-interno-afecciones.md).
