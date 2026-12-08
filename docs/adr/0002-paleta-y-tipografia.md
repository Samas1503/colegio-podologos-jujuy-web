# ADR 0002 — Paleta y tipografía

- Fecha: 2026-12-08
- Estado: aceptado

## Contexto

La credencial ya está diseñada: verde `#0B5D3B`, un verde más oscuro, oro `#C9A24A` y blanco. Quien usa el sitio, paciente o personal, a menudo tiene poca práctica digital y lo hace desde el teléfono.

## Decisión

Esos colores son los tokens de `src/app/globals.css`. El oro no es color de texto sobre fondo claro. La fuente es Atkinson Hyperlegible. El cuerpo va a 18px. El sitio sale en claro. El botón principal de shadcn mide al menos 48px.

## Consecuencias

Un componente nuevo de shadcn puede venir con un tamaño chico: hay que agrandarlo antes de usarlo como acción. El modo oscuro no se ofrece hasta una decisión aparte.
