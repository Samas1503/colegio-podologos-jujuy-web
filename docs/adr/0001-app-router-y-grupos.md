# ADR 0001 — App Router y grupos de rutas

- Fecha: 2026-12-08
- Estado: aceptado

## Contexto

El sitio tiene tres públicos que no ven lo mismo: quien entra sin cuenta, el Colegio y el matriculado. Next.js 16 es el framework pedido, con App Router.

## Decisión

Un solo `app/layout.tsx` con `<html>` y `<body>`. Tres grupos: `(publico)`, `(panel)` y `(profesional)`. El grupo no sale en la URL. Las páginas del Colegio cuelgan de `/panel` y las del matriculado de `/profesional`, para que `/cursos` público y el editor del panel no ocupen la misma dirección.

## Consecuencias

Cambiar de zona recarga la navegación del cliente solo si en el futuro hubiera dos layouts raíz. Hoy no: los tres grupos comparten el layout raíz. Hay que mantener los enlaces en `src/config/navegacion.ts`.
