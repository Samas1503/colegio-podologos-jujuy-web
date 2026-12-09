# Integración con la API

El frontend habla con [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). El contrato objetivo es `docs/openapi/v1.yaml` más los cambios propuestos en las specs del backend. La tabla única de operaciones es la sección «Contrato consolidado» de [`gestion-profesionales-api/docs/specs/README.md`](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/README.md). Esta página resume cómo lo consume el frontend; ante una diferencia, manda esa tabla y la spec de la etapa.

## Base

- Prefijo `/v1` y JSON.
- URL en `NEXT_PUBLIC_API_BASE_URL`.
- Tenant de este Colegio: `NEXT_PUBLIC_TENANT_SLUG=colegio-podologos-jujuy`.
- Las rutas públicas llevan el slug en el camino cuando corresponde: `/v1/publico/{tenantSlug}/...`.
- Las llamadas autenticadas envían `X-Tenant-Slug` como selector de tenant cuando una cuenta puede tener varios; no es prueba de identidad ni autorización.
- Los errores objetivo son RFC 9457 `problem+json` con `codigo` y `requestId`. El cliente también acepta el formato NestJS actual hasta que el backend publique el cambio.

El código inicial está en `src/lib/api/cliente.ts`. `src/lib/api/rutas.ts` todavía es un borrador y se alinea con este contrato en T-0.10. No se inventan campos ni rutas para adelantarse.

## Sesión

Supabase Auth emite la sesión con `@supabase/ssr` y cookies httpOnly; la API valida el JWT. El frontend consulta:

| Método | Ruta          | Uso                                                                     |
| ------ | ------------- | ----------------------------------------------------------------------- |
| GET    | `/v1/auth/me` | `Sesion` con `tenant`, `roles` y `profesionalId`; 401 si no hay sesión. |

Los roles nunca salen de `user_metadata`. El código del profesional matriculado es `profesional`. `src/proxy.ts` no autentica: solo marca zonas; la autorización real vive en el servidor.

## Desde navegador o servidor

Por el límite de IP del backend ([P-42](preguntas-abiertas.md), resuelta junto con PA-0.10 del backend: CORS por lista de orígenes y `TRUST_PROXY=1` en Vercel), estas llamadas públicas de alta frecuencia salen del navegador directo a la API, con CORS, `credentials: false` y sin token:

- verificación de credencial;
- disponibilidad pública de turnos;
- creación de la reserva pública.

Padrón, contenidos públicos y `turnos/profesionales` salen del servidor de Next, con caché corta (60 s el padrón; 300 s contenidos y profesionales). Esas peticiones salen con la IP del servidor de Next, no con la del visitante: es el riesgo que sigue abierto en PA-0.11 del backend. Todas las rutas con sesión salen del servidor de Next o de Server Actions, nunca con tokens en el navegador.

## Operaciones objetivo por etapa

Tabla corta de orientación. Los DTO, errores y parámetros exactos están en el «Contrato consolidado» del backend y en `docs/specs/`.

| Etapa     | Método y ruta                                                                                                                                                                             | Para qué                                               |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Pública 1 | `GET /v1/verificacion/{token}`                                                                                                                                                            | Verificación del QR por token opaco.                   |
| Pública 3 | `GET /v1/publico/{tenantSlug}/padron`                                                                                                                                                     | Padrón de habilitados.                                 |
| Pública 3 | `GET /v1/publico/{tenantSlug}/contenidos`<br>`GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}`                                                                                      | Autoridades, legislación, cursos y eventos publicados. |
| Pública 2 | `GET /v1/publico/{tenantSlug}/turnos/profesionales`                                                                                                                                       | Profesionales disponibles para reservar.               |
| Pública 2 | `GET /v1/publico/{tenantSlug}/turnos/disponibilidad`                                                                                                                                      | Huecos libres.                                         |
| Pública 2 | `POST /v1/publico/{tenantSlug}/turnos`                                                                                                                                                    | Crear la reserva con `Idempotency-Key`.                |
| 0         | `GET /v1/auth/me`<br>`GET /v1/tenants/actual`                                                                                                                                             | Sesión, tenant y zona horaria.                         |
| 1         | `GET /v1/profesionales`<br>`POST /v1/profesionales`<br>`GET /v1/profesionales/{profesionalId}`<br>`PATCH /v1/profesionales/{profesionalId}`                                               | Legajos del panel.                                     |
| 1         | `GET /v1/profesionales/yo`<br>`GET /v1/profesionales/yo/credencial`                                                                                                                       | Legajo y credencial propios.                           |
| 1         | `GET /v1/tipos-documento`<br>`POST /v1/tipos-documento`<br>`PATCH /v1/tipos-documento/{tipoDocumentoId}`                                                                                  | Tipos de documento.                                    |
| 1         | `GET /v1/documentos`<br>`POST /v1/documentos`<br>`PATCH /v1/documentos/{documentoId}`<br>`GET /v1/documentos/faltantes`                                                                   | Documentación y faltantes.                             |
| 1         | `GET /v1/profesionales/{profesionalId}/credencial`<br>`POST /v1/profesionales/{profesionalId}/credencial`<br>`POST /v1/profesionales/{profesionalId}/credencial/revocar`                  | Credenciales del panel.                                |
| 2         | `GET /v1/turnos`<br>`GET /v1/turnos/{turnoId}`<br>`GET /v1/pacientes/{pacienteId}/turnos`                                                                                                 | Agenda propia y turnos de un paciente.                 |
| 2         | `POST /v1/turnos/{turnoId}/confirmar`<br>`POST /v1/turnos/{turnoId}/cancelar`<br>`POST /v1/turnos/{turnoId}/reprogramar`                                                                  | Cambios autenticados del profesional.                  |
| 2         | `GET /v1/agenda/horarios`<br>`PUT /v1/agenda/horarios`<br>`GET /v1/agenda/bloqueos`<br>`POST /v1/agenda/bloqueos`<br>`DELETE /v1/agenda/bloqueos/{bloqueoId}`<br>`GET /v1/notificaciones` | Soporte de agenda y recordatorios.                     |
| 3         | `GET /v1/contenidos`<br>`POST /v1/contenidos`<br>`GET /v1/contenidos/{contenidoId}`<br>`PATCH /v1/contenidos/{contenidoId}`<br>`DELETE /v1/contenidos/{contenidoId}`                      | Gestión del portal.                                    |
| 4         | `GET /v1/pacientes`<br>`POST /v1/pacientes`<br>`PATCH /v1/pacientes/{pacienteId}`                                                                                                         | Identificación del paciente.                           |
| 4         | `GET /v1/historias-clinicas`<br>`POST /v1/historias-clinicas`<br>`GET /v1/historias-clinicas/{historiaId}`<br>`POST /v1/historias-clinicas/{historiaId}/entradas`                         | Historia clínica propia.                               |
| 5         | `GET /v1/finanzas/movimientos`<br>`POST /v1/finanzas/movimientos`<br>`GET /v1/finanzas/resumen`                                                                                           | Movimientos y fondos de tesorería.                     |
| 5         | `GET /v1/finanzas/cuotas`<br>`POST /v1/finanzas/cuotas`<br>`PATCH /v1/finanzas/cuotas/{cuotaId}`                                                                                          | Cuotas de tesorería.                                   |

## Paginación e idempotencia

Los listados objetivo usan `Pagina<T> = { datos, siguienteCursor }`. La interfaz pide `limite` y sigue con «Cargar más» usando `siguienteCursor`; filtros en la URL, cursor fuera de la URL.

Las operaciones que lo exigen llevan `Idempotency-Key` UUID v4. La reserva pública y el alta de movimiento la requieren; otros altas la aceptan como protección de reintento según la spec de la etapa.

## Tiempo real

Hoy el único stream del contrato es el de afecciones del anexo A de la etapa 4. El navegador no llama directo con token: usa `EventSource` contra el route handler del mismo origen `GET /api/historias/[historiaId]/afecciones/stream`, con la cookie de sesión. Ese proxy del servidor de Next valida sesión y rol, abre `streamAfecciones` en la API con el token del servidor y reenvía solo eventos mínimos `{seq, afeccionId, tipo}`. El contenido se vuelve a pedir por `GET .../afecciones?desde=<seq>`; si el stream falla, ese mismo GET sirve como sondeo de respaldo.

La disponibilidad de turnos no usa stream: se refresca por sondeo y el rechazo final lo decide el `409`. Si PA-2.4 define un canal propio, usa el mismo patrón de proxy del servidor.

Supabase en el frontend queda solo para Auth. Supabase Realtime no aplica porque el backend usa Neon (ADR 0008). Por cualquier canal nunca viajan DNI, legajo ni datos clínicos.

## Qué no hace el frontend

- No migra las planillas. El importador del backend por línea de comandos hace la carga y la conciliación; los archivos reales quedan fuera de git.
- No envía WhatsApp por su cuenta. Lo dispara el backend o el proveedor que se elija.
- No escribe en Google Calendar desde el navegador con una clave de Google guardada en el repo.
