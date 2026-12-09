# Visión

El Colegio de Podólogos de la Provincia de Jujuy necesita un sistema propio. Hoy los legajos están en papel y en planillas, con huecos desde 2020 y datos que a veces se contradicen. La agenda de turnos se reparte entre Geblix y Google Calendar, y por eso se superponen turnos. El público no tiene una forma simple de comprobar si quien ofrece el servicio está matriculado.

Este sitio concentra, por etapas, la información de los matriculados, la verificación de la habilitación, la difusión de capacitaciones, la agenda de turnos, la historia clínica y la gestión de fondos. La comisión que viene tiene que poder usarlo sin volver a las planillas.

## Para quién es

- Autoridades, secretaría, tesorería y comisión, que administran el Colegio.
- Matriculados, cerca de 30 según la reunión del 5 de diciembre de 2026.
- Pacientes, en gran parte adultos mayores, que muchas veces piden el turno con ayuda de un familiar.
- Público general, que verifica una credencial o consulta el padrón.

El personal usa el teléfono durante la atención. El sitio es mobile-first, con pocos pasos, letras grandes y español claro.

## Qué es este repositorio

Solo el frontend de este Colegio. El servidor es genérico y multi-tenant, para que otro colegio u otro servicio pueda reutilizarlo: [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). Este repo no implementa todavía las cinco etapas. Deja el esqueleto, la navegación y las especificaciones para construirlas.

## Cómo se entrega

Cinco etapas, en el orden de la propuesta del 5 de diciembre de 2026, y una sexta planificada para ~1 año después de la puesta en marcha (comisión por uso del sistema, sin implementar). Cada una se entrega probada y con una capacitación breve. El orden puede ajustarse con el Colegio. El detalle está en [el roadmap](roadmap.md) y en [cada etapa](etapas/01-legajos-y-credencial.md).

Quedan fuera de las etapas: videoconsultas, campañas en redes y cualquier función que no esté en la propuesta. Eso se evalúa aparte. La propuesta económica no forma parte de este repositorio.
