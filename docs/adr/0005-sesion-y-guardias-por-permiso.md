# ADR 0005 — Sesión y guardias por permiso desde `/v1/auth/me`

- Fecha: 2026-12-09
- Estado: aceptado

## Contexto

El backend define usuarios, roles y permisos efectivos por tenant, con alcance total o propio, y los expone en `GET /v1/auth/me`. El rol `comision` ya no existe. La autorización real siempre es del backend (el 403 gana), pero el frontend necesita decidir qué rutas exigen sesión, qué permisos pide cada pantalla y qué enlaces muestra el menú. El [ADR 0004](0004-guardias-sin-autenticar.md) declaró guardias de mentira que no autentican: esta decisión lo **reemplaza parcialmente** —queda como registro histórico del estado transitorio, pero la política por rol que describe se descarta— y lo complementa con el modelo definitivo.

## Decisión

1. La sesión se arma **en el servidor de Next** consultando `GET /v1/auth/me` con el token de la cookie httpOnly. Nunca se leen roles ni permisos de `user_metadata` ni del cliente. `React.cache` memoriza la llamada por request.
2. Las guardias de rutas y los menús se deciden **por permiso** (código `recurso.accion`, p. ej. `profesional.leer`, `auditoria.leer`), no por rol. El rol solo se usa para etiquetas visibles («secretaría», «profesional matriculado»).
3. **Deny by default**: una ruta privada sin permiso declarado en la política queda denegada; un permiso ausente en la sesión deniega.
4. `src/proxy.ts` hace solo la comprobación gruesa de sesión (¿hay cookie de autenticación?) y redirige a `/ingresar?volver=<ruta>`. La verificación fina la hace cada página o route handler del servidor con la sesión ya resuelta, porque el proxy no alcanza como única barrera y la autorización real es del backend.
5. El servidor de Next genera un UUID `X-Request-Id` por llamada saliente a la API (o propaga el entrante si existe) y muestra el `requestId` devuelto en los errores como «Código para soporte: …».

## Consecuencias

- `src/lib/auth/politica-rutas.ts` pasa de declarar roles a declarar permisos por prefijo; el aviso de «control no activo» del ADR 0004 se retira cuando la verificación de sesión esté implementada.
- Ninguna pantalla confía en su propia guardia: si el backend responde 403, la interfaz muestra «No tiene permiso para ver esto» aunque el menú haya ofrecido el enlace (los permisos pueden cambiar entre carga y clic).
- Los cambios de permisos se propagan sin tocar código de frontend en la mayoría de los casos: la política nombra permisos estables, no personas ni puestos.
- Detalle completo de pantallas, flujos y pruebas: [anexo de seguridad de la etapa 0](../specs/etapa-0-anexo-seguridad.md).
