# Roadmap

Orden de la propuesta del 5 de diciembre de 2026. Cada etapa se entrega probada y con una capacitación breve. El Colegio puede cambiar el orden.

| Etapa                                                           | Resultado                                                | Estado en este repo          |
| --------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------- |
| [1. Legajos y credencial QR](etapas/01-legajos-y-credencial.md) | Dejar el papel y verificar la matrícula.                 | Spec y pantallas vacías.     |
| [2. Agenda de turnos](etapas/02-agenda-de-turnos.md)            | Una agenda, sin superposiciones.                         | Spec, UX y pantallas vacías. |
| [3. Portal público](etapas/03-portal-publico.md)                | Habilitados, autoridades, legislación, cursos y eventos. | Spec y pantallas vacías.     |
| [4. Historia clínica](etapas/04-historia-clinica.md)            | Registro con ficha gráfica.                              | Spec y pantallas vacías.     |
| [5. Gestión económica](etapas/05-gestion-economica.md)          | Fondos, ingresos, gastos y cuotas.                       | Spec y pantalla vacía.       |

Antes de la etapa 1 hace falta el contrato de la API y los archivos del Colegio para la carga. Ninguno de los dos está en este repo.

Después de las cinco etapas, la reunión mencionó videoconsultas y otras funciones de Geblix. No tienen fecha ni alcance.

## Dependencias entre etapas

- El padrón de la etapa 3 lee el estado de habilitación de la etapa 1.
- El QR de la etapa 1 abre `/verificar/[matricula]`, aunque el resto del portal venga después.
- La agenda no necesita el portal público.
- La historia clínica no necesita las finanzas.
- Las finanzas leen la lista de matriculados de la etapa 1.

Por eso el orden propuesto arranca por legajos y QR. La tesorería pidió, en la reunión, tener también los turnos desde el principio. Esa diferencia sigue abierta.
