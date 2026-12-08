# ADR 0004 — Guardias que todavía no autentican

- Fecha: 2026-12-08
- Estado: aceptado

## Contexto

Los legajos y las historias clínicas son datos restringidos. La sesión todavía no existe. Un esqueleto que parezca cerrado y no lo esté es peor que uno que lo diga.

## Decisión

`src/lib/auth/politica-rutas.ts` declara qué prefijo va a exigir qué roles. `src/proxy.ts` agrega un encabezado `x-colegio-guardia: pendiente` y no redirige. Los layouts de panel y profesional muestran un aviso visible: el control no está activo y no se cargan datos reales.

## Consecuencias

Nadie debe desplegar este estado con datos del Colegio. La autorización real se implementa en el servidor cuando `/v1/auth/sesion` exista, y el aviso se reemplaza por una redirección. El proxy no alcanza como única barrera.
