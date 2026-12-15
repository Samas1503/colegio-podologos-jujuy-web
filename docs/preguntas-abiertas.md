# Preguntas abiertas

Salen de la propuesta (supuestos, exclusiones y puntos a definir) y de la reunión del 5 de diciembre de 2026. No son requisitos.

## De la propuesta

1. **Primera entrega.** La tesorería quiere todas las funciones desde el inicio, turnos incluidos. La propuesta arranca por legajos y QR, y deja la agenda para la segunda entrega. Hay que acordarlo.
2. **Plazo.** Se mencionó el 10 de enero como fecha de referencia para tener los legajos actualizados. Falta confirmar si es viable.
3. **Sitio público.** Si sigue el Google Sites previsto (autoridades, matriculados, legislación, capacitaciones, a cargo de secretaría o presidencia) o si ese contenido vive en este sistema.
4. **Permisos.** Qué información ve la comisión directiva y qué información ven los matriculados, sobre todo de su propio legajo.
5. **Finanzas.** Qué cuotas, fondos y gastos se controlan, y de qué manera. Sin importes en este repo.
6. **Consultorios.** Si los matriculados usan el sistema en su propio consultorio y cómo se incorporan al Colegio.
7. **Titularidad.** Cómo se transfiere el sistema al Colegio.
8. **Alojamiento y dominio.** Dónde queda publicado y con qué dominio.
9. **Geblix.** En la reunión se mencionó una novedad de Geblix sobre las historias clínicas a partir de enero. Hay que averiguar de qué se trata antes de cerrar la etapa 4. No está descripta en los papeles.

## De la agenda, donde el video y la propuesta no dicen lo mismo

10. **Recordatorios.** El criterio pide un WhatsApp el día anterior. El video muestra uno a las 24 h y otro a las 2 h, con «Confirmo» y «Reprogramar». ¿Cuáles se envían?
11. **Cancelar y reprogramar.** El video deja que la persona lo haga sola. La propuesta no lo pone en los criterios. ¿Entra en la etapa 2?
12. **Estados.** Libre, Nuevo, Reservado, Confirmado y Cancelado salen del video. ¿Los adopta el Colegio?
13. **Prestaciones.** El video pide elegir un servicio con duración. ¿Cuáles son, y quién las carga?
14. **Google Calendar.** El criterio dice que los turnos se reflejan en el calendario configurado. Falta saber si es uno del Colegio o uno por profesional.
15. **Chatbot.** El alcance lo incluye para solicitar turnos. No dice qué preguntas responde ni si puede reservar de punta a punta.
16. **Proveedor de WhatsApp.** No está elegido. El video nombra a Twilio o un equivalente, y correo con Resend o Brevo. No es una decisión.

## Del producto, todavía sin respuesta

17. **Zonas de la ficha gráfica.** La propuesta pide marcar la zona afectada y no define el dibujo.
18. **Foto y teléfono** del paciente, pedidos en la reunión como identificadores de la historia. Confirmar si van en la etapa 4.
19. **Cantidad final de matriculados** y cómo se reconcilian las planillas contradictorias. La reunión habló de cerca de 30.
20. **Idioma y forma de las rutas** de la API en el contrato publicado: las rutas objetivo ya están en las specs del backend, y queda abierta su publicación final en `v1.yaml`.
21. **Dónde vive la sesión:** Supabase Auth o la API.

## De las specs por etapa (2026-12-08)

22. **Verificar sin QR.** `/verificar` sin token: ¿solo instrucciones y enlace al padrón, o búsqueda por matrícula contra el padrón público? Por defecto, solo instrucciones.
23. **Título profesional y generador offline de la credencial.** Propuesta del backend: `CredencialDetalle` entrega `emitidaEn`, `urlVerificacion` y `fotoUrl` (null por PA-1.7); el frontend imprime. Falta el título profesional y saber si el generador offline sigue (spec etapa 1 / PA-1.7).
24. **Emitir y revocar credenciales.** Propuesta del backend: `issueCredencial` y `revokeCredencial` para presidencia y secretaría (spec etapa 1). Falta publicarlas en v1.yaml.
25. **Legajo propio.** Propuesta del backend: `GET /v1/profesionales/yo`, `GET /v1/profesionales/yo/credencial` y `profesionalId` en `Sesion` (spec etapas 0 y 1). Falta publicarlas en v1.yaml.
26. **Documentación propia.** La matriz dice que el profesional presenta su documentación. Propuesta del backend: PA-1.2 depende del almacén de archivos. ¿Sube archivos o solo consulta el estado?
27. **Cuentas.** Propuesta del backend: alta manual con runbook (PA-1.5). Queda abierta la recuperación de contraseña y el primer ingreso.
28. **Profesionales en la reserva.** Propuesta del backend: `listProfesionalesAgenda` (spec etapa 2). Falta publicarla en v1.yaml.
29. **Teléfono en la reserva.** Propuesta del backend: acepta `telefono` E.164 opcional y sin teléfono no programa el recordatorio (spec etapa 2 / RN-2.6 y RN-2.13). Falta la decisión de UX del Colegio.
30. **Confirmar, cancelar y reprogramar.** Propuesta del backend: esas acciones pasan a exigir sesión del profesional; la autogestión del paciente queda en PA-2.5 (spec etapa 2).
31. **Tiempo real.** Propuesta del backend: ADR 0008 elige Neon; Supabase Realtime no aplica, la disponibilidad se refresca por sondeo y el rechazo final es 409; un canal propio queda en PA-2.4.
32. **Contenidos del portal.** Propuesta del backend: CRUD con `ContenidoPublico`/`Contenido`, publicar o despublicar con PATCH `publicado` y cuerpo Markdown (spec etapa 3). Falta publicarlo en v1.yaml.
33. **Padrón en buscadores.** ¿Se indexa el padrón público en Google? Por defecto, no.
34. **Historia clínica en el contrato.** Propuesta del backend: pacientes, detalle de historia y entradas con fichas incluidas (spec etapa 4); la foto queda en PA-4.4. Falta publicarla en v1.yaml.
35. **Pantalla del panel para historia clínica.** Si nadie del panel accede a historias, ¿se mantiene `/panel/historia-clinica`? Por defecto, solo informativa.
36. **Finanzas en el contrato.** Propuesta del backend: esquemas de resumen y cuotas, filtros y paginación (spec etapa 5). Falta la moneda.
37. **Formato de error.** Propuesta del backend: RFC 9457 problem+json con `codigo` y `requestId` (RN-0.18 de la spec etapa 0 del backend). El frontend entiende NestJS hasta que se publique.
38. **Encabezado del tenant.** Propuesta del backend: `X-Tenant-Slug` se mantiene como selector, no como identidad (RN-0.8). El cliente lo envía para usuarios con varios tenants.
39. **Título en el padrón.** Es PA-3.3 del backend: el wireframe muestra «Lic. en Podología» y `PadronItem` no trae el título.
40. **Puerto local.** La API documenta `localhost:3000`, el mismo puerto de `next dev`.
41. **Credencial vertical.** ¿Se imprime también desde el sistema? ¿Con qué medidas?
42. **Límite por IP y llamadas desde el servidor.** El backend limita las rutas públicas por IP y no confía en `X-Forwarded-For` en producción. Si el servidor de Next llama por todas las visitas, comparte una sola IP. Por defecto, verificación, disponibilidad y reserva se llaman desde el navegador. ¿Lo acepta el backend o prefiere un encabezado de confianza firmado por el frontend? **Resuelta el 2026-12-08:** el backend la acepta (PA-0.10 del backend): verificación, disponibilidad y reserva se llaman directo desde el navegador, con CORS por lista de orígenes y límite por IP con `TRUST_PROXY=1` en Vercel (RN-0.23 y RN-0.37 de la spec de etapa 0 del backend). **Ajustada el 2026-12-08 por decisión del responsable:** el padrón, los contenidos públicos y `turnos/profesionales` se piden desde el servidor de Next, con caché; solo verificación, disponibilidad y reserva salen del navegador. El riesgo de la IP compartida del servidor de Next queda en PA-0.11 del backend.

## De la reunión del 2026-12-13 con el Colegio (2026-12-14)

Estas preguntas se registran en el backend con código PA-x.y; el frontend las referencia con el mismo código. Resumen en [referencias/reunion-2026-12-13.md](referencias/reunion-2026-12-13.md).

- **PA-0.14.** Quién compra y registra el dominio propio del Colegio (se compra con el mail del Colegio). Hasta tenerlo, las credenciales son de prueba ([ADR 0008](adr/0008-credenciales-de-prueba-hasta-el-dominio-propio.md)).
- **PA-0.15.** Qué servicio de almacenamiento en la nube se contrata para imágenes y fotos, incluidas las de historias clínicas. Requiere un servicio pago, a definir por separado.
- **PA-0.16.** Qué vía tienen los matriculados que no tengan cuenta de Google, si el ingreso es solo por Google ([ADR 0007](adr/0007-ingreso-con-cuenta-de-google.md)).
- **PA-0.17.** Qué operación ejecuta la materialización del primer ingreso con Google (endpoint o hook del backend) y si el frontend la invoca después del callback o el backend la dispara solo. Hasta documentarse en OpenAPI, el punto de invocación queda previsto sin implementar.
- **PA-0.18.** Si el backend expone el estado del dominio o de la configuración de verificación, para que el aviso de credenciales de prueba refleje la configuración real en vez de la comparación de host del frontend ([ADR 0008](adr/0008-credenciales-de-prueba-hasta-el-dominio-propio.md)).
- **PA-0.19.** Si el backend expone los límites de tamaño y los tipos admitidos por contexto de archivo, o si el frontend mantiene valores orientativos propios y el 413/400 del backend sigue siendo la única verdad.
- **PA-0.20.** La matriz generada del backend usa `usuario.asignar_rol` y el anexo de usuarios usa `rol.asignar`/`rol.retirar` para el mismo permiso, con valores que difieren para presidencia. ¿Qué códigos devuelve `/v1/auth/me`? Mientras tanto la política de rutas no depende de ese código.
- **PA-1.12.** Si las credenciales se pueden imprimir antes de fin de año.
- **PA-1.13.** Lista exacta de los 15 documentos requeridos del legajo y cuáles son obligatorios (la confirma el Colegio). El circuito de revisión se implementa genérico por tipo mientras tanto.
- **PA-1.14.** Contenido exacto de la credencial. Dato institucional pendiente.
- **PA-1.15.** Si tesorería ve el panel de inicio y la exportación CSV de legajos.
- **PA-2.11.** Lista completa de tipos de turno y sus duraciones (la define el Colegio con los profesionales).
- **PA-2.12.** Quién valida a los usuarios pacientes (el sistema automáticamente, el profesional, secretaría u otro). Hasta resolverla, solo la validación automática por OTP.
- **PA-3.13.** Número de ley de creación del Colegio y fecha de creación, para el aviso de información pública en el portal. Mientras tanto el aviso no muestra ningún número inventado.
- **PA-3.14.** Si se muestra la localidad de cada matriculado en la provincia.
- **PA-3.15.** Qué roles, además de presidencia, ven las quejas y sugerencias (lo define la comisión directiva).
- **PA-3.16.** Quién puede enviar quejas y sugerencias (¿solo profesionales matriculados, también pacientes o público?) y si se admite el anonimato. Hoy: solo profesionales y el sistema siempre registra al autor.
- **PA-3.17.** Documentos exactos y circuito completo de la solicitud de matriculación de recién egresados.
- **PA-4.11.** Cómo se registra la clasificación de diabetes del paciente (campo fijo del núcleo, pregunta de plantilla o ambos).
- **PA-4.12.** Descripciones de afecciones aportadas por los podólogos matriculados expertos (reunión a planificar).
- **PA-7.1.** Qué servicio de IA se usará para el dictado por voz (cada profesional conecta y paga su propia suscripción).
- **PA-7.2.** Si hace falta un consentimiento específico del paciente para el dictado y la transcripción con IA.
- **PA-8.1.** Fuentes clínicas y validación de las correlaciones entre afecciones del pie y el resto del cuerpo.
- **PA-9.1.** Lista completa de especialidades (la envía la presidencia): pie diabético, heridas, ortopodología, biomecánica y otras.
- **Comisión directiva.** Composición completa de la comisión directiva del Colegio (dato institucional pendiente, junto con PA-3.13 y PA-1.14).

Resueltas o cerradas por la reunión:

- **Primera entrega (pregunta 1).** Resuelta el 2026-12-13: la presidencia aprobó la etapa 1 y fijó su entrega para el 2026-12-19; cuando esté lista, el Colegio coordina el lanzamiento y la dirección web.
- **Especialidades en perfiles.** Decidido el 2026-12-13: al inicio no se muestran, todos ejercen podología general ([ADR 0011](adr/0011-especialidades-diferidas-en-perfiles-publicos.md)); se suman en la etapa 9.
- **Google Calendar.** Aprobado el 2026-12-13: la agenda se sincroniza con Google Calendar, uno por profesional.

## Campos del legajo

- **P-46. Campos definitivos del legajo.** Pendientes del padrón oficial de asociados, que llega el 2026-12-10. Hasta entonces nombre y apellido, DNI, fecha de nacimiento, contacto, fecha de alta en la matrícula, formación (cursos, títulos, certificaciones), foto, especialidades y lugar de atención se modelan como provisionales (ver `docs/plan-fase-1.md` §7). También queda abierto si el lugar de atención es público.

## Comisión por uso (etapa 6, planificada)

- **P-43. Qué se entiende por uso.** **Resuelta el 2026-12-08:** es el cobro de una cuota por asociado para poder usar el sistema, una suscripción de plataforma por asociado activo, replicada a los asociados de otras instituciones (cada tenant). Equivale a PA-6.1 del backend.
- **P-44. Quién consulta el reporte de comisión por uso.** **Resuelta el 2026-12-08:** solo el responsable, como administrador de la plataforma. Nunca los usuarios de un tenant. Equivale a PA-6.2 del backend.
- **P-45. Preguntas nuevas de la etapa 6.** Asociado «activo», período de facturación, medio de cobro, identificación del administrador de plataforma, avisos al tenant y auditoría de plataforma: PA-6.3 a PA-6.8 del backend. Sin importes en este repositorio. **Resuelta en parte el 2026-12-08:** un usuario activo es cada usuario que tiene acceso al sistema y está validado por su institución (PA-6.3); el período se fija en un contrato semestral o anual por institución que detalla el monto mensual por asociado, con facturación mensual (PA-6.4); el cobro es por Mercado Pago a la cuenta del responsable, integración a configurar luego (PA-6.5); la institución ve sus contratos y sus facturas mensuales con el detalle por asociado, en solo lectura (PA-6.7). **Actualizada el 2026-12-08, resuelta:** el administrador de plataforma se identifica con roles en la base de datos (PA-6.6); sus acciones se auditan igual que las de todos los roles, en una auditoría de plataforma aparte (PA-6.8); el registro de un usuario lo valida un administrador de la institución (`administrador_institucion`, planificado) o un secretario/encargado (`secretaria`); el conteo se hace dentro de la primera semana de cada mes; presidencia, secretaría y tesorería ven los contratos y las facturas de su institución, en solo lectura, y toda consulta queda auditada. **Ampliada el 2026-12-08:** `administrador_institucion` también los ve, en solo lectura y auditado. Además, `administrador_institucion` pide altas de socios, en cualquier momento, y `administrador_plataforma` las aprueba o rechaza. Altas fuera de fecha: aprobación hasta el día 15 inclusive, mes completo como línea «Alta extraordinaria» en la factura siguiente; después del día 15, desde el conteo mensual siguiente.

Las specs de `docs/specs/` citan estas preguntas como P-nn.

Cuando una de estas se cierre, se anota la fecha en el [cerebro](CEREBRO.md) y se actualiza la spec. No se borra la pregunta: se marca como resuelta.
