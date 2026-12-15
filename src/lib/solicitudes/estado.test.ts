import { describe, expect, it } from "vitest";
import { ETIQUETA_ESTADO_SOLICITUD, transicionesVisibles } from "./estado";

describe("transicionesVisibles", () => {
  it("desde nueva se puede observar, aprobar o rechazar", () => {
    expect(transicionesVisibles("nueva")).toEqual({
      puedeAprobar: true,
      puedeObservar: true,
      puedeRechazar: true,
    });
  });

  it("desde observada solo aprobar o rechazar", () => {
    expect(transicionesVisibles("observada")).toEqual({
      puedeAprobar: true,
      puedeObservar: false,
      puedeRechazar: true,
    });
  });

  it("los estados finales no ofrecen acción", () => {
    for (const estado of ["aprobada", "rechazada"] as const) {
      expect(transicionesVisibles(estado)).toEqual({
        puedeAprobar: false,
        puedeObservar: false,
        puedeRechazar: false,
      });
    }
  });

  it("las etiquetas son las exactas de RN-3.15", () => {
    expect(ETIQUETA_ESTADO_SOLICITUD).toEqual({
      nueva: "Nueva",
      observada: "Observada",
      aprobada: "Aprobada",
      rechazada: "Rechazada",
    });
  });
});
