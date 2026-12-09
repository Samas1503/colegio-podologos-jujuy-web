# Roadmap

Orden de la propuesta del 5 de diciembre de 2026, más una sexta etapa planificada para unos 12 meses después de la puesta en marcha. Cada etapa se entrega probada y con una capacitación breve. El Colegio puede cambiar el orden.

| Etapa                                                             | Resultado                                                | Estado en este repo                                       | Spec detallada                                            |
| ----------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| 0. Fundación UX y sistema de diseño, transversal                  | Base de diseño, accesibilidad, API, seguridad y pruebas. | Spec detallada, sin implementar.                          | [spec](specs/etapa-0-fundacion-ux-y-sistema-de-diseno.md) |
| [1. Legajos y credencial QR](etapas/01-legajos-y-credencial.md)   | Dejar el papel y verificar la matrícula.                 | Spec y pantallas vacías.                                  | [spec](specs/etapa-1-legajos-y-credencial.md)             |
| [2. Agenda de turnos](etapas/02-agenda-de-turnos.md)              | Una agenda, sin superposiciones.                         | Spec, UX y pantallas vacías.                              | [spec](specs/etapa-2-agenda-de-turnos.md)                 |
| [3. Portal público](etapas/03-portal-publico.md)                  | Habilitados, autoridades, legislación, cursos y eventos. | Spec y pantallas vacías.                                  | [spec](specs/etapa-3-portal-publico.md)                   |
| [4. Historia clínica](etapas/04-historia-clinica.md)              | Registro con ficha gráfica.                              | Spec y pantallas vacías.                                  | [spec](specs/etapa-4-historia-clinica.md)                 |
| [5. Gestión económica](etapas/05-gestion-economica.md)            | Fondos, ingresos y gastos.                               | Spec y pantalla vacía.                                    | [spec](specs/etapa-5-gestion-economica.md)                |
| [6. Cuotas y auditoría de pagos](etapas/06-cuotas-y-auditoria.md) | Estado de la cuota de cada asociado y su auditoría.      | Planificada (~1 año). No implementar hasta su aprobación. | [spec](specs/etapa-6-cuotas-y-auditoria.md)               |

Antes de la etapa 1 hace falta el contrato de la API y los archivos del Colegio para la carga. Ninguno de los dos está en este repo.

Después de las seis etapas, la reunión mencionó videoconsultas y otras funciones de Geblix. No tienen fecha ni alcance.

## Dependencias entre etapas

- El padrón de la etapa 3 lee el estado de habilitación de la etapa 1.
- El QR de la etapa 1 abre `/verificar/[token]`, aunque el resto del portal venga después.
- La agenda no necesita el portal público.
- La historia clínica no necesita las finanzas.
- Las finanzas de la etapa 5 no leen legajos. La etapa 6 (cuotas por asociado) sí necesitará la lista de matriculados de la etapa 1 y no empieza hasta su aprobación.

Por eso el orden propuesto arranca por legajos y QR. La tesorería pidió, en la reunión, tener también los turnos desde el principio. Esa diferencia sigue abierta.
