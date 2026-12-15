# ADR 0007 — Ingreso con cuenta de Google en la interfaz

- Fecha: 2026-12-14
- Estado: aceptado

## Contexto

En la reunión del 2026-12-13 el Colegio decidió que cada matriculado tiene un usuario generado automáticamente y que el ingreso es con cuenta de Google. El backend lo fijó en su ADR 0023: Google se configura como proveedor federado del proveedor externo de identidad (Supabase Auth), la API no maneja contraseñas ni códigos OAuth, la cuenta del matriculado nace de una precarga automática al aprobarse el legajo y la vinculación ocurre en el primer ingreso, cuando el email verificado de la identidad de Google coincide con el declarado en el legajo.

La spec vigente del frontend quedó desactualizada en dos puntos: la etapa 1 describe un ingreso con correo y contraseña de Supabase Auth, y la implementación actual de `/ingresar` solo tiene el selector de usuarios ficticios del driver `dev` (en desarrollo local y, con clave compartida, en el sandbox de demostración). Además, la accesibilidad de autenticación (WCAG 2.2, criterio 3.3.8) empuja a no exigir memoria ni transcribir contraseñas cuando existe una vía federada.

Lo que esta decisión no puede romper:

- la sesión se arma en el servidor de Next desde `GET /v1/auth/me` y las guardias son por permiso ([ADR 0005](0005-sesion-y-guardias-por-permiso.md));
- el token viaja solo del lado del servidor en `Authorization: Bearer` y la cookie es httpOnly;
- el driver `dev` está prohibido en la producción real del backend, igual que cualquier dato real antes del dominio propio (ADR 0027 del backend).

## Decisión

1. `/ingresar` tiene como acción principal —y única en producción— el botón «Continuar con Google», construido según los lineamientos de marca de Google para botones de ingreso: logo oficial multicolor sin modificar, fondo claro, borde visible y texto oscuro. El logo es marca de un tercero y es la única excepción de paleta del sistema; nunca se usa el logo solo, sin texto. No existe formulario de correo y contraseña: la plataforma no guarda contraseñas y ninguna pantalla las pide.
2. El flujo OAuth/OIDC lo ejecuta el proveedor externo de identidad con `@supabase/ssr`: el botón redirige el navegador a Google y el retorno entra por una ruta de callback del propio sitio (`/ingresar/callback`) que intercambia el código del lado del servidor. La API sigue recibiendo únicamente el JWT emitido por el proveedor externo, enviado como `Bearer` desde el servidor de Next. La infraestructura de sesión del ADR 0005 (cookie httpOnly, `obtenerSesion()`, `React.cache`) no cambia.
3. El selector de usuarios de desarrollo convive solo fuera de la producción real: desarrollo local y sandbox de demostración con datos ficticios. Se renderiza únicamente cuando la configuración de entorno habilita el proveedor `dev`, siempre debajo de un separador visible que lo marca como entorno de prueba, y nunca en un build de producción contra el dominio real: ahí el botón de Google es el único camino y ninguna clave de desarrollo llega al HTML.
4. Los estados posteriores al ingreso se deciden exclusivamente por `GET /v1/auth/me` y sus códigos de error, con textos uniformes que no revelan si un correo existe ni exponen datos del legajo: cuenta sin acceso (sin precarga, conflicto bloqueado o sin membresía), cuenta en validación (membresía `pendiente` del registro manual) y cuenta habilitada. Los textos exactos y las historias verificables están en la actualización 2026-12-14 de la [spec de etapa 0](../specs/etapa-0-fundacion-ux-y-sistema-de-diseno.md).
5. La operación de escritura que materializa la cuenta automática del matriculado en el primer ingreso la documenta el backend en OpenAPI cuando se implemente. El frontend no inventa esa ruta: deja previsto el punto de invocación inmediatamente después del callback y lo registra como pregunta abierta PA-0.17.
6. Las redirecciones siguen las reglas del anexo de lanzamiento del backend: el destino final del flujo vuelve al frontend configurado, en producción bajo el dominio propio, y `volver` acepta solo rutas internas. Nunca se respeta una URL arbitraria enviada por el cliente.
7. Cerrar sesión termina también la sesión del proveedor externo, no solo la cookie local, para que «Ingresar con otra cuenta» muestre el selector de cuentas de Google.

## Consecuencias

- La historia H-1.1, la pantalla «Ingreso» y la tarea T-1.01 de la spec de etapa 1 quedan actualizadas por la sección 16 de la spec de etapa 0 en todo lo que difieran: correo y contraseña se descarta como vía de ingreso.
- La abstracción `ProveedorAuth` deja de modelar credenciales de contraseña. El ingreso federado no pasa por la Server Action actual de usuario y clave, sino por redirección del navegador y callback con intercambio en el servidor; el selector dev conserva su camino actual solo en entornos de prueba.
- El sandbox de demostración mantiene su aviso de datos ficticios y su clave compartida mientras exista; no es el ingreso del lanzamiento real.
- Los matriculados sin cuenta de Google no tienen vía alternativa de ingreso hasta que el backend resuelva su PA-0.16: la interfaz no ofrece ni improvisa excepciones.
- La corrección del email del legajo es un circuito institucional auditado del backend; el frontend solo orienta con «avísele a secretaría» cuando una cuenta no tiene acceso.

## Alternativas descartadas

- **Correo y contraseña de Supabase Auth** (lo que decía la spec de etapa 1): contradice el pedido del Colegio, agrega fricción de memoria y de recuperación, y la plataforma no guarda contraseñas por diseño.
- **Botón genérico sin marca o solo el logo de Google:** incumple los lineamientos de marca de Google y deja un control sin etiqueta visible, inaceptable por accesibilidad.
- **Enlace mágico o invitación por email como vía principal:** el backend lo descartó como prueba de identidad (su ADR 0023); un enlace reenviable no prueba la titularidad de la identidad federada.
- **Mantener el selector dev también en producción «por las dudas»:** expone cuentas ficticias, confunde a las personas usuarias y el driver está prohibido en la producción real del backend.
