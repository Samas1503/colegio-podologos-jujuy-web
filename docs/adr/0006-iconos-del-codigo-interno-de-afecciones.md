# ADR 0006 — Íconos del código interno de afecciones: SVG monocromo, nunca solos

- Fecha: 2026-12-09
- Estado: aceptado

## Contexto

El Colegio de Podólogos de Jujuy usa una simbología propia de charting con 30 símbolos (código interno de afecciones) que se suma al CIE-10 del mapa corporal. La lámina original es material privado y no entra al repositorio; los símbolos tienen que reconstruirse como íconos SVG a partir de su transcripción. La lámina tiene ambigüedades reales: los pares 10/11 y 29/30 se distinguen solo por la forma o el grosor del trazo, y la ortografía «HALLUS» está pendiente de confirmación. Los trazos tienen que ser validados por María C. Pardo (tesorera del Colegio). El frontend necesita una decisión única sobre cómo se dibujan y cómo se nombran para que leyenda, picker, mapa e impresión no diverjan.

## Decisión

1. **Un solo componente** `IconoAfeccionInterna` indexado por `icono_clave` (`afi-01`…`afi-30`), con `viewBox` común `0 0 24 24`, trazo monocromo en `currentColor` y grosor común (`stroke-width` 2, extremos redondeados). La distinción 29/30 se sostiene por grosor y tamaño del trazo, no por color.
2. **El símbolo nunca transmite información solo.** Todo uso visible acompaña el ícono con el número de código o el nombre. El ícono lleva `role="img"` y `aria-label` «Código N: NOMBRE», o `aria-hidden="true"` cuando el texto equivalente ya está visible al lado.
3. **Nada de color como discriminador**: ni entre códigos ni entre incipiente/pronunciado. Forma, grosor y número, por accesibilidad y daltonismo.
4. **Todo el set queda marcado «pendiente de validación»** hasta que María C. Pardo lo apruebe (PA-4C.1); la interfaz muestra la nota «Símbolos en revisión por el Colegio» en leyenda y picker. Validar no exige un flujo de aprobación en la aplicación: es una revisión asistida por la vista de la leyenda.
5. La ortografía de la lámina («HALLUS») se respeta en los nombres hasta que María decida (PA-4C.2). No se corrige por cuenta propia.
6. Un `icono_clave` desconocido —por ejemplo un código nuevo > 30— usa un respaldo genérico con el número visible, nunca un hueco silencioso.

## Consecuencias

- La capa de códigos internos del mapa 3D no hereda las formas de categoría CIE-10 del anexo A: usa estos símbolos, en una capa separada y conmutable.
- Cambiar un trazo tras la validación de María toca un solo archivo por ícono; ninguna pantalla dibuja símbolos por su cuenta.
- Los rellenos sólidos (afi-12, punto de afi-02, cuadrante de afi-24) heredan `currentColor` igual que los trazos: el símbolo nunca introduce un color propio.
- Detalle completo de pantallas, tabla de trazos y pruebas: [anexo C del código interno de afecciones](../specs/etapa-4-anexo-c-codigo-interno-afecciones.md).

**Decisión del 2026-12-09 (Samuel, responsable): los códigos son solo para los profesionales.** El rol `paciente` nunca ve el código interno (catálogo, símbolos, leyenda, selector ni marcas): ni en la API, ni en vistas del paciente, ni en exportaciones o impresión de su historia. Público y sin autenticar, nunca. Los roles administradores conservan solo el acceso ya especificado.
