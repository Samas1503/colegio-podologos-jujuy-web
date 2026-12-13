# Integración con la API

El frontend habla con [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). El contrato objetivo es `docs/openapi/v1.yaml` más los cambios propuestos en las specs del backend. La tabla única de operaciones es la sección «Contrato consolidado» de [`gestion-profesionales-api/docs/specs/README.md`](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/README.md). Esta página resume cómo lo consume el frontend; ante una diferencia, manda esa tabla y la spec de la etapa.

## Base

- Prefijo `/v1` y JSON.
- URL en `NEXT_PUBLIC_API_BASE_URL`; las llamadas del servidor de Next pueden usar `API_BASE_URL` si está definida.
- Tenant de este Colegio: `NEXT_PUBLIC_TENANT_SLUG=colegio-podologos-jujuy`.
- Las rutas públicas llevan el slug en el camino cuando corresponde: `/v1/publico/{tenantSlug}/...`.
- Las llamadas autenticadas envían `X-Tenant-Slug` como selector de tenant cuando una cuenta puede tener varios; no es prueba de identidad ni autorización.
- Los errores objetivo son RFC 9457 `problem+json` con `codigo` y `requestId`. El cliente también acepta el formato NestJS actual hasta que el backend publique el cambio.

El cliente está en `src/lib/api/cliente.ts`, las rutas en `src/lib/api/rutas.ts` y los recursos en `src/lib/api/recursos.ts`. No se inventan campos ni rutas para adelantarse.

## Sesión y permisos

En desarrollo el ingreso usa el driver `dev` del backend: `POST /v1/auth/dev/sesion` con `{ usuario: "<clave dev>" }` devuelve `{ accessToken, expiraEn }`. El token se guarda en la cookie httpOnly `cp_sesion` (`SameSite=Lax`, `Secure` en producción) y viaja en `Authorization: Bearer` solo del lado del servidor. El driver `supabase` (Supabase Auth con `@supabase/ssr`) queda como punto de extensión y no se implementa en esta fase.

| Método | Ruta          | Uso                                                                                          |
| ------ | ------------- | -------------------------------------------------------------------------------------------- |
| GET    | `/v1/auth/me` | `Sesion` con `tenant`, `roles` y `profesionalId`; 401 si no hay sesión. Una vez por request. |

Los roles nunca salen de `user_metadata`. El código del profesional matriculado es `profesional`. `src/proxy.ts` no autentica: solo marca zonas; la autorización real vive en el servidor y el backend decide con 401/403.

**Permisos.** El frontend autoriza por permiso (`profesionales.leer`, `contenidos.gestionar`, etc.), no por rol suelto. Si `/v1/auth/me` trae el arreglo `permisos`, se usa tal cual; si no, se derivan de los roles con la tabla `PERMISOS_POR_ROL` del frontend hasta que el backend lo publique (pendiente de coordinación, ver abajo).

## Auditoría y trazabilidad

- El cliente genera y envía `X-Request-Id` (UUID) en cada llamada. Cuando el backend responde un error con `requestId`, la interfaz lo muestra para poder cruzarlo con los registros.
- En las mutaciones autenticadas que salen del servidor de Next, el cliente **reenvía `X-Forwarded-For` con la IP del visitante y el `User-Agent` original**, para que la auditoría del backend registre quién actuó desde dónde y no la IP del servidor de Next.
- Nunca se registran datos personales en la consola ni en mensajes de error visibles.

## Desde navegador o servidor

Por el límite de IP del backend ([P-42](preguntas-abiertas.md), resuelta junto con PA-0.10 del backend: CORS por lista de orígenes y `TRUST_PROXY=1` en Vercel), la **verificación de credencial** sale del navegador directo a la API (`GET /v1/verificacion/{token}`), con CORS, `credentials: "omit"` y sin token. En las etapas siguientes se sumarán la disponibilidad pública de turnos y la creación de la reserva.

**Padrón, perfiles y contenidos públicos salen del servidor de Next con caché** (`use cache` en `src/lib/api/publico-servidor.ts`):

| Recurso                               | Caché | Etiqueta                            |
| ------------------------------------- | ----- | ----------------------------------- |
| Padrón de habilitados                 | 60 s  | `padron`                            |
| Contenidos públicos por tipo y por id | 300 s | `contenidos(tipo)`, `contenido(id)` |
| Perfil público de un profesional      | 300 s | `perfil(id)`                        |

Después de publicar o editar un contenido, la Server Action invalida con `revalidateTag`/`updateTag` de `next/cache`. Estas peticiones salen con la IP del servidor de Next, no con la del visitante: es el riesgo que sigue abierto en PA-0.11 del backend. Todas las rutas con sesión salen del servidor de Next o de Server Actions, nunca con tokens en el navegador.

## Operaciones usadas por el frontend (etapas 0, 1 y 3)

Tabla corta de orientación. Los DTO, errores y parámetros exactos están en el «Contrato consolidado» del backend y en `docs/openapi/v1.yaml`. Las filas de la etapa 2 quedan como referencia del próximo entregable: el frontend todavía no las consume.

| Etapa      | Método y ruta                                                                                                                                                                                       | Para qué                                                                                                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0          | `POST /v1/auth/dev/sesion`                                                                                                                                                                          | Ingreso de desarrollo por clave de usuario de prueba.                                                                                                                                                        |
| 0          | `GET /v1/auth/me`                                                                                                                                                                                   | Sesión, tenant, roles y permisos.                                                                                                                                                                            |
| 0          | `GET /v1/usuarios`<br>`POST /v1/usuarios/{usuarioId}/validar`<br>`POST /v1/usuarios/{usuarioId}/rechazar`<br>`POST /v1/usuarios/{usuarioId}/roles`<br>`DELETE /v1/usuarios/{usuarioId}/roles/{rol}` | Validación de registros y asignación de roles (administrador de la institución).                                                                                                                             |
| Pública 1  | `GET /v1/verificacion/{token}`                                                                                                                                                                      | Verificación del QR por token opaco, desde el navegador.                                                                                                                                                     |
| Pública 3  | `GET /v1/publico/{tenantSlug}/padron`                                                                                                                                                               | Padrón de habilitados (sin `id` ni datos personales).                                                                                                                                                        |
| Pública 3  | `GET /v1/publico/{tenantSlug}/profesionales/{profesionalId}`                                                                                                                                        | Perfil público de un habilitado (formación con respaldo documental).                                                                                                                                         |
| Pública 3  | `GET /v1/publico/{tenantSlug}/contenidos`<br>`GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}`                                                                                                | Autoridades, legislación, cursos y eventos publicados. Los cursos y eventos traen `portadaUrl` cuando tienen imagen.                                                                                          |
| Pública 3  | `GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}/portada`                                                                                                                                     | Portada pública de un curso o evento publicado (404 uniforme si no corresponde). En el navegador se usa el proxy interno `/api/publico/contenidos/{contenidoId}/portada`, que solo reenvía imágenes.           |
| 0          | `GET /v1/estadisticas`                                                                                                                                                                              | Tablero del inicio del panel: agregados del tenant (legajos, credenciales, documentación, contenidos, usuarios y actividad). Cada bloque llega en `null` cuando el rol no tiene su permiso de base; la interfaz solo muestra los bloques presentes. |
| 1          | `GET /v1/profesionales`<br>`POST /v1/profesionales`<br>`GET /v1/profesionales/{profesionalId}`<br>`PATCH /v1/profesionales/{profesionalId}`                                                         | Legajos del panel. La ficha incluye los campos de la adenda (datos personales por rol, formación).                                                                                                           |
| 1          | `GET /v1/profesionales/{profesionalId}/formacion`                                                                                                                                                   | Formación del legajo (títulos, cursos, certificaciones).                                                                                                                                                     |
| 1          | `GET /v1/profesionales/yo`<br>`GET /v1/profesionales/yo/credencial`                                                                                                                                 | Legajo y credencial propios.                                                                                                                                                                                 |
| 1          | `GET /v1/tipos-documento`<br>`POST /v1/tipos-documento`<br>`PATCH /v1/tipos-documento/{tipoDocumentoId}`                                                                                            | Tipos de documento.                                                                                                                                                                                          |
| 1          | `GET /v1/documentos`<br>`POST /v1/documentos`<br>`PATCH /v1/documentos/{documentoId}`<br>`GET /v1/documentos/faltantes`                                                                             | Documentación y faltantes.                                                                                                                                                                                   |
| 0          | `POST /v1/archivos`<br>`GET /v1/archivos`<br>`GET /v1/archivos/{archivoId}`<br>`GET /v1/archivos/{archivoId}/contenido`                                                                             | Subida, metadata y descarga autenticada de imágenes/documentos. En el navegador se usan los proxies internos `/api/archivos` y `/api/archivos/{archivoId}/contenido`; el token no sale del servidor de Next. La portada de un curso o evento se sube con contexto `contenidos/curso` o `contenidos/evento`, `entidadTipo=contenido` y el id del contenido: el backend toma la imagen más reciente como portada y valida que el contexto coincida con el tipo. |
| 1          | `GET /v1/profesionales/{profesionalId}/credencial`<br>`POST /v1/profesionales/{profesionalId}/credencial`<br>`POST /v1/profesionales/{profesionalId}/credencial/revocar`                            | Credenciales del panel.                                                                                                                                                                                      |
| 3          | `GET /v1/contenidos`<br>`POST /v1/contenidos`<br>`GET /v1/contenidos/{contenidoId}`<br>`PATCH /v1/contenidos/{contenidoId}`<br>`DELETE /v1/contenidos/{contenidoId}`                                | Gestión del portal. El borrado es **lógico**: `DELETE` acepta un motivo y la confirmación avisa que se puede restaurar.                                                                                      |
| 3          | `POST /v1/contenidos/{contenidoId}/restaurar`                                                                                                                                                       | Restaurar un contenido eliminado (con `incluirEliminados` en el listado para verlos).                                                                                                                        |
| 2 (futuro) | `GET/POST /v1/publico/{tenantSlug}/turnos...`, `GET /v1/turnos...`, agenda y bloqueos                                                                                                               | Referencia del próximo entregable; no se consume en esta fase.                                                                                                                                               |

## Paginación e idempotencia

Los listados objetivo usan `Pagina<T> = { datos, siguienteCursor }`. La interfaz pide `limite` y sigue con «Cargar más» usando `siguienteCursor`; filtros en la URL, cursor fuera de la URL.

Las operaciones que lo exigen llevan `Idempotency-Key` UUID v4. La emisión de credencial la envía; la reserva pública y el alta de movimiento la requerirán en sus etapas.

## Tiempo real

Hoy el único stream del contrato es el de afecciones del anexo A de la etapa 4. El navegador no llama directo con token: usa `EventSource` contra el route handler del mismo origen `GET /api/historias/[historiaId]/afecciones/stream`, con la cookie de sesión. Ese proxy del servidor de Next valida sesión y rol, abre `streamAfecciones` en la API con el token del servidor y reenvía solo eventos mínimos `{seq, afeccionId, tipo}`. El contenido se vuelve a pedir por `GET .../afecciones?desde=<seq>`; si el stream falla, ese mismo GET sirve como sondeo de respaldo.

La disponibilidad de turnos no usa stream: se refresca por sondeo y el rechazo final lo decide el `409`. Si PA-2.4 define un canal propio, usa el mismo patrón de proxy del servidor.

Supabase en el frontend queda solo para Auth. Supabase Realtime no aplica porque el backend no usa la base de Supabase. Por cualquier canal nunca viajan DNI, legajo ni datos clínicos.

## Pendientes de coordinación con el backend

Lo que el frontend ya consume o espera y el backend tiene que confirmar o publicar:

1. **CORS**: la respuesta del backend debe exponer la cabecera `X-Request-Id` (`Access-Control-Expose-Headers`) para que la verificación desde el navegador pueda mostrar el id en errores.
2. **Permisos en `/v1/auth/me`**: que la respuesta incluya el arreglo `permisos` calculado en el servidor; mientras tanto el frontend los deriva de los roles.
3. **DTOs de la adenda del legajo**: `datosPersonales` (solo presidencia y secretaría, con auditoría de lectura), formación embebida en la ficha, `CamposAdendaLegajo` en `ProfesionalDetalle` y `LegajoPropio`, y `FormacionPublica` en el perfil público.
4. **Endpoints de usuarios**: listado con filtros `estadoRegistro`, `rol` y `q`, validar, rechazar con motivo, asignar y retirar roles; nadie puede asignarse roles a sí mismo.
5. **Borrado lógico y restauración**: `DELETE` lógico con motivo y `POST /restaurar` en contenidos; `incluirEliminados` en el listado de gestión. El mismo patrón se espera en cualquier recurso eliminable; los legajos nunca se borran.
6. **Errores `problem+json`**: formato RFC 9457 con `codigo` y `requestId` en todas las operaciones implementadas.

## Qué no hace el frontend

- No migra las planillas. El importador del backend por línea de comandos hace la carga y la conciliación; los archivos reales quedan fuera de git.
- No envía WhatsApp por su cuenta. Lo dispara el backend o el proveedor que se elija.
- No escribe en Google Calendar desde el navegador con una clave de Google guardada en el repo.
