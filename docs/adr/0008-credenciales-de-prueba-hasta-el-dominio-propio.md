# ADR 0008 — Aviso de credenciales de prueba hasta el dominio propio

- Fecha: 2026-12-14
- Estado: aceptado

## Contexto

La reunión del 2026-12-13 decidió que el sistema se lanzará con un dominio propio del Colegio, comprado con el correo institucional. El backend lo fijó en su ADR 0027: ninguna credencial con datos reales se emite antes de que el dominio propio esté activo y configurado como base de verificación, porque el QR impreso queda ligado a esa URL para siempre.

Mientras tanto, el sitio corre en una dirección de prueba y la operativa de la etapa 1 —emisión e impresión de credenciales de prueba con datos ficticios, verificación del QR— ya existe y se usa en las demos. La interfaz tiene que evitar dos errores de lectura: que alguien del Colegio crea que una credencial impresa desde la dirección de prueba es la definitiva, y que un visitante desconfíe de una verificación futura porque alguna vez vio una de prueba sin explicación.

## Decisión

1. Mientras el sitio no corra sobre el dominio institucional configurado, las superficies de credenciales muestran un aviso de «credencial de prueba»:
   - en `/panel/credenciales` como banda informativa: «Las credenciales emitidas desde esta dirección son de prueba. Las definitivas se emiten cuando el Colegio tenga su dominio propio.»;
   - en la confirmación de emisión, antes de confirmar: «Esta credencial es de prueba hasta que el Colegio tenga su dominio propio.»;
   - en `/profesional/mi-credencial` con el mismo criterio.
2. El aviso no bloquea la operación: emitir e imprimir de prueba es justamente lo que hay que poder hacer antes del lanzamiento.
3. La detección es del lado del servidor: se compara el host de la request con la variable de entorno del dominio institucional, sin dominios literales escritos en componentes. Si no se puede determinar, el aviso se muestra: la interfaz falla cerrada a favor de la advertencia. La puerta real —poder o no emitir credenciales con datos reales— es el `CONFIGURACION_INCOMPLETA` del backend, que la interfaz traduce sin reinterpretar.
4. La página pública de verificación no lleva el aviso: su respuesta ya es mínima (nombre, matrícula, habilitación y Colegio) y agregarle texto de prueba confundiría al público que verifica. Durante la etapa de prueba, las credenciales de prueba usan datos ficticios, así que ninguna verificación real puede confundirse.
5. Cuando el dominio propio esté activo, el aviso desaparece solo por la comparación del host, sin tocar código ni textos.

## Alternativas descartadas

- **Bloquear la emisión hasta el dominio propio:** impediría las demos y la validación con datos ficticios que el propio Colegio está recorriendo.
- **Aviso también en la verificación pública:** ensucia la respuesta mínima y asusta al público sin beneficio; las credenciales de prueba no identifican personas reales.
- **Marca de agua «PRUEBA» en la credencial impresa:** se evaluó, pero la credencial impresa de prueba ya se distingue porque solo se usa internamente con datos ficticios; si el Colegio la pide para la logística de la primera tanda (PA-1.12), se revisa como decisión aparte.

## Consecuencias

- Tarea de implementación: T-1.27 de la [spec de la etapa 1](../specs/etapa-1-legajos-y-credencial.md).
- La compra y configuración del dominio quedan en PA-0.14 y en el anexo de lanzamiento del backend; nada de eso se implementa en el frontend.
