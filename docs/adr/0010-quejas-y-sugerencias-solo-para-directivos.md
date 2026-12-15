# ADR 0010 — Quejas y sugerencias: superficies separadas y visibilidad por permiso

- Fecha: 2026-12-14
- Estado: aceptado

## Contexto

La reunión del 2026-12-13 pidió una pestaña de quejas y sugerencias «visible solo para directivos». El backend lo fijó en su ADR 0024: nunca hay exposición pública, el envío inicial es solo de profesionales matriculados y la lectura inicial es solo de presidencia, con los demás roles en PA-3.15. El profesional no tiene lectura: la matriz le da `sugerencia.registrar` pero no `sugerencia.leer`.

El rol `comision` fue eliminado el 2026-12-09, así que «directivos» no es un rol del sistema: la visibilidad solo puede expresarse con la matriz de permisos efectivos que devuelve `/v1/auth/me`.

## Decisión

1. Dos superficies separadas y mínimas: `/profesional/sugerencias` es solo de envío y `/panel/sugerencias` es la bandeja de gestión. No existe una pantalla de «mis sugerencias» para el profesional, porque no tiene permiso de lectura; mostrarle una casilla vacía o bloqueada generaría una expectativa falsa.
2. El formulario dice explícitamente «Tu nombre queda registrado» y nunca usa la palabra «anónima». La ocultación del nombre a los directivos, si la comisión la decide, es una configuración del backend y de presentación interna; no es una promesa que la interfaz pueda hacer.
3. Las entradas de menú se construyen solo desde los permisos efectivos de `/me`. Ningún código del frontend nombra roles para esta función: cuando la comisión responda PA-3.15, los roles habilitados ven la entrada sin tocar código.
4. La respuesta a una queja se comunica por los canales institucionales, no por el sistema. El mensaje de éxito del envío lo dice con claridad.

## Alternativas descartadas

- **Una sola pantalla compartida con pestañas de envío y buzón:** mezcla dos permisos distintos en una ruta y complica la guardia; además el profesional vería la pestaña del buzón aunque no pueda usarla.
- **Buzón de lectura para el autor:** contradice la matriz (`sugerencia.leer` profesional No) y la decisión del backend.
- **Texto de «envío anónimo»:** falso para el sistema —la fila siempre registra al autor— y una promesa que el frontend no controla.

## Consecuencias

- La pantalla de envío aclara que la respuesta llega por los canales institucionales del Colegio.
- Cuando PA-3.15 o PA-3.16 cambien la matriz, la interfaz se adapta sola por permisos; solo habría que revisar textos si se habilita el envío a pacientes o público, porque hoy no existen esas superficies.
