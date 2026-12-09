import { describe, expect, it } from "vitest";
import type { ProfesionalDetalle } from "@/lib/api/tipos";
import {
  BORRADOR_LEGAJO_VACIO,
  armarDatosAdenda,
  dividirEspecialidades,
  normalizarMatricula,
  validarBorradorLegajo,
  valoresInicialesDeLegajo,
} from "./validacion-alta";

function borradorValido() {
  return {
    ...BORRADOR_LEGAJO_VACIO,
    nombreCompleto: "Ana Ejemplo",
    matricula: "MP-0000",
  };
}

describe("normalizarMatricula", () => {
  it("quita espacios al principio y al final", () => {
    expect(normalizarMatricula("  MP-0000  ")).toBe("MP-0000");
  });
});

describe("dividirEspecialidades", () => {
  it("separa por coma, recorta y descarta vacías", () => {
    expect(dividirEspecialidades("Pie diabético, Ortesis ,, Podología general ")).toEqual([
      "Pie diabético",
      "Ortesis",
      "Podología general",
    ]);
  });

  it("devuelve lista vacía con texto vacío", () => {
    expect(dividirEspecialidades("")).toEqual([]);
  });
});

describe("validarBorradorLegajo", () => {
  it("acepta un borrador válido sin errores", () => {
    expect(validarBorradorLegajo(borradorValido())).toEqual({});
  });

  it("pide el nombre completo", () => {
    const errores = validarBorradorLegajo({ ...borradorValido(), nombreCompleto: "   " });
    expect(errores.nombreCompleto).toBe("Ingrese el nombre completo.");
  });

  it("exige al menos 2 caracteres en el nombre", () => {
    const errores = validarBorradorLegajo({ ...borradorValido(), nombreCompleto: "A" });
    expect(errores.nombreCompleto).toBe("El nombre completo necesita al menos 2 caracteres.");
  });

  it("rechaza un nombre de más de 200 caracteres", () => {
    const errores = validarBorradorLegajo({
      ...borradorValido(),
      nombreCompleto: "a".repeat(201),
    });
    expect(errores.nombreCompleto).toBe("El nombre completo no puede superar los 200 caracteres.");
  });

  it("pide la matrícula", () => {
    const errores = validarBorradorLegajo({ ...borradorValido(), matricula: "  " });
    expect(errores.matricula).toBe("Ingrese la matrícula.");
  });

  it("rechaza una matrícula de más de 30 caracteres", () => {
    const errores = validarBorradorLegajo({ ...borradorValido(), matricula: "M".repeat(31) });
    expect(errores.matricula).toBe("La matrícula no puede superar los 30 caracteres.");
  });

  it("rechaza caracteres fuera del formato de matrícula", () => {
    for (const invalida of ["MP 0001", "MP_0001", "matrícula", "MP@1"]) {
      const errores = validarBorradorLegajo({ ...borradorValido(), matricula: invalida });
      expect(errores.matricula).toBe(
        "La matrícula solo puede tener letras, números, punto, barra y guion.",
      );
    }
  });

  it("acepta matrículas con punto, barra y guion", () => {
    for (const valida of ["MP-0000", "MP.12/34", "123"]) {
      const errores = validarBorradorLegajo({ ...borradorValido(), matricula: valida });
      expect(errores.matricula).toBeUndefined();
    }
  });

  it("valida la matrícula con trim aplicado", () => {
    const errores = validarBorradorLegajo({ ...borradorValido(), matricula: " MP-0000 " });
    expect(errores.matricula).toBeUndefined();
  });

  it("rechaza un estado de habilitación fuera del enum", () => {
    const errores = validarBorradorLegajo({
      ...borradorValido(),
      estadoHabilitacion: "inventado",
    });
    expect(errores.estadoHabilitacion).toBe("Elija un estado de habilitación válido.");
  });

  it("acepta los estados del enum y la cadena vacía", () => {
    for (const estado of ["pendiente", "habilitado", "no_habilitado", ""]) {
      const errores = validarBorradorLegajo({ ...borradorValido(), estadoHabilitacion: estado });
      expect(errores.estadoHabilitacion).toBeUndefined();
    }
  });

  it("rechaza una fecha de alta con formato inválido", () => {
    const errores = validarBorradorLegajo({
      ...borradorValido(),
      fechaAltaMatricula: "01/03/2020",
    });
    expect(errores.fechaAltaMatricula).toBe(
      "La fecha de alta en la matrícula no es una fecha válida.",
    );
  });
});

describe("armarDatosAdenda", () => {
  it("incluye solo las claves con valor", () => {
    const datos = armarDatosAdenda({
      ...borradorValido(),
      nombre: "Ana",
      apellido: "Ejemplo",
      fechaAltaMatricula: "2020-03-01",
      especialidades: "Pie diabético, Ortesis",
      lugarAtencion: "Consultorio ficticio",
    });
    expect(datos).toEqual({
      nombre: "Ana",
      apellido: "Ejemplo",
      fechaAltaMatricula: "2020-03-01",
      especialidades: ["Pie diabético", "Ortesis"],
      lugarAtencion: "Consultorio ficticio",
    });
  });

  it("devuelve objeto vacío sin campos de la adenda", () => {
    expect(armarDatosAdenda(borradorValido())).toEqual({});
  });
});

describe("valoresInicialesDeLegajo", () => {
  function detalleBase(): ProfesionalDetalle {
    return {
      id: "30000000-0000-4000-8000-000000000001",
      nombreCompleto: "Ana Ejemplo",
      matricula: "MP-0001",
      estadoHabilitacion: "habilitado",
      datos: {},
      userId: null,
      credencial: null,
      creadoEn: "2026-01-01T00:00:00.000Z",
      actualizadoEn: "2026-01-01T00:00:00.000Z",
      documentacion: { presentados: 0, faltantes: 0 },
    };
  }

  it("lee la adenda del nivel principal", () => {
    const valores = valoresInicialesDeLegajo({
      ...detalleBase(),
      nombre: "Ana",
      apellido: "Ejemplo",
      fechaAltaMatricula: "2020-03-01",
      especialidades: ["Pie diabético"],
      lugarAtencion: "Consultorio ficticio",
    });
    expect(valores.nombre).toBe("Ana");
    expect(valores.apellido).toBe("Ejemplo");
    expect(valores.fechaAltaMatricula).toBe("2020-03-01");
    expect(valores.especialidades).toBe("Pie diabético");
    expect(valores.lugarAtencion).toBe("Consultorio ficticio");
  });

  it("cae a `datos` si el nivel principal no trae la adenda", () => {
    const valores = valoresInicialesDeLegajo({
      ...detalleBase(),
      datos: {
        nombre: "Ana",
        especialidades: ["Ortesis"],
        lugarAtencion: "Localidad Ficticia",
      },
    });
    expect(valores.nombre).toBe("Ana");
    expect(valores.especialidades).toBe("Ortesis");
    expect(valores.lugarAtencion).toBe("Localidad Ficticia");
  });

  it("devuelve cadenas vacías sin adenda", () => {
    const valores = valoresInicialesDeLegajo(detalleBase());
    expect(valores.nombre).toBe("");
    expect(valores.especialidades).toBe("");
  });
});
