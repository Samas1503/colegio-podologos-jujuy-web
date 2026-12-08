# Integración con la API

El frontend habla con [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). El cerebro de ese repositorio está en [`docs/CEREBRO.md`](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md).

Todo lo de abajo es el contrato que este sitio **espera**. Al 8 de diciembre de 2026 la API todavía no lo publicó en `main`. Cuando lo publique, se ajustan `src/lib/api/rutas.ts` y esta página. No se inventan campos para adelantarse.

## Base

- Prefijo `/v1`.
- JSON.
- URL en `NEXT_PUBLIC_API_BASE_URL`.
- Tenant de este Colegio: `NEXT_PUBLIC_TENANT_SLUG=colegio-podologos-jujuy`.
- El cliente manda el tenant en `X-Tenant-Slug`. Si la API elige otro mecanismo (subdominio o camino), se cambia el cliente y se anota en el cerebro.

El código está en `src/lib/api/cliente.ts`. Un error HTTP se convierte en `ErrorApi` con el estado y la ruta. No se muestra el cuerpo crudo al paciente.

## Sesión

La propuesta pide cuenta y contraseña para los legajos, y acceso según el rol. No dice si la sesión la emite Supabase Auth o la propia API.

Borrador, a confirmar:

| Método | Ruta              | Uso                                               |
| ------ | ----------------- | ------------------------------------------------- |
| GET    | `/v1/auth/sesion` | Rol y usuario de la sesión actual. 401 si no hay. |

El navegador no guarda la clave de servicio. Si hace falta un token, va en `Authorization: Bearer` y lo obtiene `obtenerToken`. Hoy esa función no está conectada.

`src/proxy.ts` no autentica. Solo marca `/panel` y `/profesional` con un encabezado `x-colegio-guardia: pendiente`. La autorización de verdad va a vivir en el servidor, junto con la sesión, no solo en el proxy.

## Rutas que el frontend va a necesitar

Públicas, sin sesión, con la menor cantidad de datos:

| Método | Ruta                          | Devuelve                                           |
| ------ | ----------------------------- | -------------------------------------------------- |
| GET    | `/v1/padron`                  | Habilitados: nombre visible, matrícula, título.    |
| GET    | `/v1/verificacion/:matricula` | Si esa matrícula está habilitada. Nada del legajo. |

Con sesión:

| Método    | Ruta                          | Para qué                                           | Etapa |
| --------- | ----------------------------- | -------------------------------------------------- | ----- |
| GET       | `/v1/profesionales`           | Alta y ficha del matriculado.                      | 1     |
| GET       | `/v1/legajos`                 | Legajo y habilitación.                             | 1     |
| GET       | `/v1/documentacion/pendiente` | Quiénes no presentaron y qué falta.                | 1     |
| GET       | `/v1/disponibilidad`          | Horarios libres por profesional y prestación.      | 2     |
| POST      | `/v1/turnos`                  | Reserva con DNI. Rechaza si el horario ya se tomó. | 2     |
| GET       | `/v1/turnos`                  | Agenda: fecha, hora y quién reservó.               | 2     |
| GET, POST | `/v1/cursos`                  | Lectura pública y edición con rol.                 | 3     |
| GET, POST | `/v1/eventos`                 | Igual que los cursos.                              | 3     |
| GET, POST | `/v1/historias-clinicas`      | Solo el profesional autorizado.                    | 4     |
| GET, POST | `/v1/movimientos`             | Ingresos y gastos.                                 | 5     |
| GET       | `/v1/cuotas`                  | Estado de cuota, sin que este repo fije importes.  | 5     |

Los verbos de confirmar, reprogramar y cancelar un turno se agregan cuando se confirme ese flujo. Ver la [spec de UX](ux-reserva-de-turnos.md).

## Tiempo real

La disponibilidad de turnos tiene que actualizarse cuando otra persona reserva. El frontend se suscribe con la clave anónima de Supabase (`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

`crearClienteSupabaseNavegador()` devuelve `null` si esas variables están vacías. El nombre de canal `turnos:{profesionalId}` es un marcador de posición.

Por ese canal solo puede viajar «este horario ya no está libre». No la historia clínica, no el legajo, no el DNI.

## Qué no hace el frontend

- No migra las planillas. La carga y la revisión de contradicciones es parte de la aceptación de la etapa 1, con los archivos que entregue el Colegio, fuera de git.
- No envía WhatsApp por su cuenta. Lo dispara el backend o el proveedor que se elija.
- No escribe en Google Calendar desde el navegador con una clave de Google guardada en el repo.
