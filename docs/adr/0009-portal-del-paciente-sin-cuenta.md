# ADR 0009 — Portal del paciente sin cuenta: sesión corta de portal en el navegador

- Fecha: 2026-12-14
- Estado: aceptado

## Contexto

La reunión del 2026-12-13 pidió pacientes «validados por el sistema» con «un código de acceso único». El backend lo especificó en la sección 16 de su spec de etapa 2: la validación es automática al completar el primer OTP de WhatsApp, el código de acceso solo inicia el circuito y la autenticación real es siempre el código de un solo uso, con un token de portal de 30 minutos.

El frontend tenía dos decisiones previas que rozan: «el paciente no tiene cuenta» (documento fundacional) y las rutas autenticadas del personal salen del servidor de Next con cookie httpOnly. Había que decidir cómo vive la sesión del paciente en el navegador sin convertirla en una cuenta ni contradecir la arquitectura de sesión del personal.

## Decisión

1. `/mis-turnos` no usa la cookie `cp_sesion` ni la sesión del personal. El token de portal de 30 minutos vive solo en memoria y `sessionStorage` de la pestaña, nunca en `localStorage`: se pierde al cerrar la pestaña y no se comparte entre pestañas. Es la contracara visible de «sin cuenta»: cada vuelta empieza con DNI o código y un OTP nuevo.
2. Las llamadas del portal salen del navegador directo a la API pública con el token de portal en `Authorization: Bearer`, como la verificación del QR y la reserva: son rutas `@Publico` del backend con su propio throttler, y pasarlas por el servidor de Next las convertiría en tráfico de una sola IP.
3. El ingreso es un solo campo con dos modos explicados en texto —DNI o código de acceso— y nunca pide ambos ni una contraseña. La respuesta a un código inexistente es idéntica a la de uno existente (RN-2.21 de la spec).
4. La interfaz avisa antes del vencimiento de los 30 minutos con la opción de renovar el OTP, y no renueva en silencio: la renovación es una prueba de posesión nueva.
5. Nada del portal se cachea: `no-store` en todas las respuestas y ningún dato del paciente en la caché compartida del servidor de Next.

## Alternativas descartadas

- **Cookie httpOnly de portal como la del personal:** implica pasar por el servidor de Next, choca con el throttler por IP del backend para rutas públicas y convierte al paciente en un usuario más de la sesión de personal, que es exactamente lo que el modelo evita.
- **`localStorage` para «recordar» al paciente:** sobrevive al cierre del navegador y convierte el token en una credencial persistente de facto, lo que el backend descartó explícitamente.
- **Cuenta con contraseña opcional:** fuera de alcance decidido por el backend; el código de acceso no es una contraseña.

## Consecuencias

- Si una decisión futura habilita validación manual de pacientes (PA-2.12) o efectos nuevos de la validación, esta decisión no cambia: el circuito de acceso es el mismo.
- Los tests e2e del portal verifican que nada queda en `localStorage` y que cerrar la pestaña pierde la sesión.
