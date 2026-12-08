# Glosario

Términos del Colegio y de este repositorio. Si una palabra no está acá ni en la propuesta, no asumir el significado: dejarla en [preguntas abiertas](preguntas-abiertas.md).

## Del Colegio

**Colegio.** Colegio de Podólogos de la Provincia de Jujuy, creado en el marco de la Ley 5784/13.

**Matrícula.** Inscripción de un profesional en el Colegio. En la credencial y en la URL de verificación se muestra como un identificador corto, no como el DNI.

**Matriculado.** Podólogo inscripto en el Colegio. En el sistema también se lo llama profesional.

**Habilitado.** Matriculado que puede ejercer. Estar inscripto no alcanza: hubo personas inscriptas que ya no estaban habilitadas. El padrón público muestra solo habilitados.

**Legajo.** Expediente del matriculado: sus datos, la matrícula, el estado de habilitación y la documentación presentada o faltante. El acceso es restringido.

**Prontuario.** Documentación que el Colegio pide una vez por año.

**Comisión.** Comisión directiva. Qué puede ver cada integrante no está definido.

**Presidencia, secretaría, tesorería.** Autoridades con tareas distintas. Secretaría y presidencia actualizan el portal. Tesorería lleva legajos y, en la etapa 5, los fondos.

**Credencial.** Carné profesional, personal e intransferible, con un código QR. Hay un frente horizontal, un dorso y una versión vertical. La paleta de este sitio sale de ese diseño.

**Padrón.** Listado público de profesionales habilitados. Tiene que coincidir con el estado del legajo.

**Turno.** Reserva de atención. La persona lo pide con el DNI, sobre días y horarios libres. No puede haber dos en el mismo horario.

**Prestación.** El servicio que se reserva, con una duración. Sale del video de referencia adaptado a podología. El Colegio todavía no pasó el catálogo.

**Ficha gráfica.** Dibujo de la zona afectada en el pie, en la línea de la ficha que usan los odontólogos. Las zonas concretas no están definidas.

**Historia clínica.** Registro digital del paciente, con la ficha gráfica. Solo la abre el profesional autorizado. En la reunión se pidió identificar al paciente con foto y teléfono.

**Cuota.** Aporte del matriculado al Colegio. En la etapa 5 se consulta su estado. Este repositorio no define montos.

**Geblix.** Programa de consultorio que hoy usan para agenda, recordatorios, chatbot e historia clínica. La etapa 2 lo reemplaza en la agenda. No se comunica con Google Calendar y por eso se superponen turnos.

## Del sistema

**Tenant.** Institución dentro de la API genérica. Este sitio es el tenant del Colegio de Jujuy. Otro colegio sería otro tenant, no otro frontend.

**Route group.** Carpeta de Next.js entre paréntesis, como `(publico)`. Ordena el código y no cambia la URL.

**Design token.** Nombre estable de un valor visual. Por ejemplo, el verde `#0B5D3B` es el token de marca, no un color suelto en cada pantalla.

**Guardia de rol.** Lugar del código que va a exigir un rol. Hoy avisa y no bloquea.

**Proxy.** Archivo `src/proxy.ts` de Next.js 16. Reemplaza al antiguo middleware. En este repo solo marca las zonas protegidas.

**DNI.** Documento con el que el paciente se identifica para reservar. No es una cuenta.

**Verificación pública.** Página que responde si una matrícula está habilitada. No muestra el legajo.

**Tiempo real.** Aviso, vía Supabase, de que un horario dejó de estar libre. El canal todavía no está definido por la API.

**ADR.** Architecture Decision Record. Decisión corta y fechada en `docs/adr/`.
