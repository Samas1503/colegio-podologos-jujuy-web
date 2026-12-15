# ADR 0007 — Autenticación propia del backend; Supabase descartado

- Fecha: 2026-12-15
- Estado: aceptado

## Contexto

El esqueleto original asumió Supabase Auth (ADR 0003 del backend) y la reunión del 13/12 definió el ingreso con Google por esa vía (ADR 0023 del backend), que la rama `feat/reunion-13-12-etapas-1-3` llegó a implementar en el frontend con `@supabase/ssr`. La infraestructura real es otra: la base de datos está en Neon y no existe ningún proyecto de Supabase. En paralelo el backend construyó su propio ingreso por credenciales (identificador + contraseña, con contraseñas iniciales generadas por el importador) que no depende de ningún servicio externo.

## Decisión

1. La única vía de ingreso es la propia del backend: `POST /v1/auth/ingreso` con identificador (usuario, DNI o correo) y contraseña. El token vive en la cookie httpOnly `cp_sesion` y solo lo lee el servidor de Next.
2. No hay código ni dependencias de Supabase en este repositorio: el flujo Google/`@supabase/ssr` de la rama integrada se excluyó del merge y queda solo en la historia de git.
3. La evaluación del estado de la cuenta (`evaluarAccesoCuenta`: sin acceso, en revisión, validada) se conserva porque es agnóstica del proveedor: se decide solo por `/v1/auth/me` (RN-0.18).
4. Si algún día se quiere ingreso federado (Google u otro), requiere soporte del backend que hoy no existe y una decisión nueva: no será por Supabase.

## Consecuencias

- El ADR 0023 del backend quedó sin piso técnico y debe revisarse en ese repositorio.
- Los estados de membresía («en revisión», «sin acceso») aplican igual al ingreso por credenciales: una cuenta puede existir y no tener acceso a la zona de negocio.
- La pantalla de ingreso muestra el formulario de credenciales, el enlace a la solicitud de matriculación y los estados uniformes de cuenta; no muestra atajos de desarrollo ni botones de demostración.
