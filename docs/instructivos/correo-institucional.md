# Instructivo — Tu correo institucional del Colegio

**Para quien capacita:** este documento se puede entregar tal cual a cada profesional. La parte de la secretaría está al final. Tiempo estimado por persona: 15 minutos si ya tiene Gmail.

## ¿Qué es tu correo institucional?

Es una dirección profesional con el dominio del Colegio, formada por tu nombre y apellido, por ejemplo:

```
nombre.apellido@colegiopodologosjujuy.com
```

**No es una casilla nueva que tengas que revisar.** Todo lo que te escriban a esa dirección llega a tu correo personal de siempre. Y cuando vos respondés, podés hacerlo _como_ la dirección institucional, así quien te escribe ve el correo del Colegio y no el tuyo personal.

Lo que ganas:

- Los pacientes y las instituciones ven una dirección seria del Colegio, no `juanitoperez85@...`.
- Tu correo personal queda privado: nadie lo conoce.
- Si el día de mañana cambiás tu correo personal, solo avisás a secretaría y la dirección institucional sigue siendo la misma.

---

## Paso 1 — Confirmar la verificación (una sola vez, 2 minutos)

Cuando secretaría dé de alta tu dirección, **te llega un correo de Cloudflare a tu casilla personal** con asunto parecido a "Verify your email address".

1. Abrilo.
2. Hacé click en el botón o enlace de verificación.
3. Listo: desde ese momento, todo lo que te escriban a tu dirección institucional llega a tu casilla personal.

> ⚠️ Si no hacés este click, **el reenvío no funciona**. Es el paso más importante. Si no te llegó, revisá spam o pedile a secretaría que reenvíe la verificación.

---

## Paso 2 — Recibir: no hay nada que hacer

Los correos institucionales llegan mezclados con los de tu casilla personal. Si querés distinguirlos, podés crear una etiqueta automática en Gmail (opcional):

1. En Gmail, arriba en el buscador, escribí: `para:nombre.apellido@colegiopodologosjujuy.com` (con tu dirección real).
2. Click en el ícono de filtros (los sliders) → **Crear filtro**.
3. Marcá **Aplicar la etiqueta** → creá una etiqueta nueva llamada `Colegio`.
4. **Crear filtro**. Desde ahora todo lo institucional llega etiquetado.

---

## Paso 3 — Responder y escribir como el Colegio (una sola vez, 10 minutos)

Esto es lo que hace que tus respuestas salgan _desde_ la dirección institucional. Se configura una vez en Gmail y queda para siempre, en la computadora y en el celular.

### 3.1 — Activá la verificación en dos pasos (si no la tenés)

1. Entrá a [myaccount.google.com/security](https://myaccount.google.com/security).
2. En **Verificación en dos pasos**, activala siguiendo los pasos (te pide el celular).

### 3.2 — Generá una contraseña de aplicación

1. Entrá a [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. En nombre escribí `Correo Colegio` y tocá **Crear**.
3. Google te muestra una contraseña de 16 letras. **Anotala o copiala** — la usás en el siguiente paso y no la vas a volver a ver.

### 3.3 — Agregá la dirección en Gmail

1. En Gmail de la computadora, tocá el engranaje ⚙️ → **Ver todos los ajustes**.
2. Pestaña **Cuentas e importación**.
3. En la sección **Enviar como**, tocá **Añadir otra dirección de correo electrónico**.
4. En la ventana que se abre:
   - **Nombre:** tu nombre y apellido como querés que se vea (ej: `Adrián Muestra`).
   - **Correo electrónico:** tu dirección institucional completa.
   - Dejá tildado **Tratar como alias**. Siguiente.
5. En la pantalla del servidor de correo:
   - **Servidor SMTP:** `smtp.gmail.com`
   - **Puerto:** `587`
   - **Nombre de usuario:** tu dirección de Gmail personal completa (la que usás para entrar a Gmail).
   - **Contraseña:** pegá la **contraseña de aplicación** de 16 letras del paso 3.2 (no tu contraseña normal).
   - Dejá tildada la conexión segura con **TLS**. Tocá **Añadir cuenta**.
6. Gmail envía un correo de verificación a tu dirección institucional → **te llega a tu casilla sola** (gracias al paso 1). Abrilo y hacé click en el enlace de confirmación.
7. Si te lo pregunta, elegí **Responder desde la dirección a la que se envió el mensaje** (recomendado): así, cuando te escriben al Colegio respondés como el Colegio y cuando te escriben a tu correo personal respondés como vos, automáticamente.

### 3.4 — Probar que funciona

1. Redactá un correo nuevo. En el campo **De** ahora aparece un desplegable con tus dos direcciones.
2. Mandate una prueba a vos mismo o a un compañero usando la dirección del Colegio y verificá que llega con el remitente institucional.

---

## En el celular

No hay que configurar nada extra: la aplicación de Gmail usa la misma configuración. Al redactar un correo, tocá el campo **De** arriba y elegí la dirección institucional.

---

## Preguntas frecuentes

**¿El Colegio puede leer mi correo personal?**
No. El reenvío copia hacia tu casilla lo que llega a la dirección institucional, nada más. Tu casilla personal no se comparte. Transparencia en sentido contrario: quien administra el dominio del Colegio puede cambiar adónde apunta tu dirección institucional (por ejemplo si te das de baja), pero no puede entrar a tu Gmail.

**¿Qué pasa si me escriben y yo no verifiqué la dirección (paso 1)?**
El correo no llega y no hay aviso. Por eso la verificación es lo primero.

**¿Puedo usar esto con Hotmail/Outlook u otro correo que no sea Gmail?**
El paso 1 y 2 funcionan igual con cualquier casilla. El paso 3 está explicado para Gmail; si usás otro correo, avisale a secretaría que lo vemos en la capacitación.

**¿Qué pasa si cambio mi correo personal?**
Avisás a secretaría, se actualiza el destino y verificás de nuevo. Tu dirección institucional no cambia.

**¿Pierdo esto si dejo el Colegio?**
La dirección institucional es del Colegio: si te das de baja, la dirección se da de baja con vos. Tus correos ya recibidos quedan en tu casilla personal.

---

## Para secretaría — alta de una dirección nueva (5 minutos)

1. Entrar a `dash.cloudflare.com` → `colegiopodologosjujuy.com` → **Email** → **Email Routing** → **Custom addresses** → **Create address**.
2. Completar:
   - **Custom address:** la dirección institucional formada por `nombre.apellido` en minúsculas, sin acentos ni ñ. Ante homónimos (dos profesionales con el mismo nombre y apellido), agregar la inicial del segundo nombre y anotarlo en la planilla.
   - **Destination:** el correo personal del profesional.
3. Avisarle al profesional que le va a llegar el correo de verificación y que **tiene que confirmarlo** (paso 1 de este instructivo).
4. Verificación de funcionamiento: mandar un correo de prueba a la dirección institucional y confirmar con el profesional que llegó.
5. Registrar el alta en la planilla de direcciones: dirección institucional, profesional, fecha de alta, estado de la verificación.

**Si el profesional no encuentra el correo de verificación:** en Email Routing → **Destination addresses** se puede reenviar la verificación con **Resend verification email**.

**Baja:** en **Custom addresses**, eliminar la regla de la dirección. La dirección deja de existir y quien escriba recibe rebote.
