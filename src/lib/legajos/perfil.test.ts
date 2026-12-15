import { describe, expect, it } from "vitest";
import type { Formacion } from "@/lib/api/tipos";
import {
  aPerfilPublico,
  formacionInternaDe,
  formacionPublicaDe,
  ordenarFormacion,
  tituloPrincipal,
} from "@/lib/legajos/perfil";

function item(parcial: Partial<Formacion> & { id: string; titulo: string }): Formacion {
  return {
    tipo: "curso",
    institucion: "Institución Ejemplo",
    fecha: null,
    anio: null,
    horas: null,
    detalle: null,
    documentoId: null,
    tieneRespaldo: false,
    estadoValidacion: "pendiente",
    validadaEn: null,
    ...parcial,
  };
}

describe("aPerfilPublico", () => {
  it("copia solo los campos públicos y descarta todo lo demás de una respuesta contaminada", () => {
    // Respuesta «contaminada»: la API nunca debería mandar esto, pero si lo hace no se filtra.
    const contaminada = {
      id: "30000000-0000-4000-8000-000000000001",
      nombreCompleto: "Ana Ejemplo",
      fotoUrl: null,
      matricula: "MP-0001",
      estadoHabilitacion: "habilitado",
      // RN-3.22: las especialidades no existen en el contrato; si llegan, se descartan.
      especialidades: ["Pie diabético"],
      dni: "12345678",
      fechaNacimiento: "1980-01-01",
      telefono: "+5493880000000",
      email: "ana@example.com",
      domicilio: "Calle Ficticia 123",
      datosPersonales: { dni: "12345678" },
      lugarAtencion: "San Salvador de Jujuy",
      datos: { planilla: "secreta" },
      formacion: [
        {
          id: "f1",
          tipo: "especializacion",
          titulo: "Especialización en pie diabético",
          institucion: "Universidad Ejemplo",
          documentoId: "doc-secreto",
          estadoValidacion: "validada",
          validadaEn: "2026-01-10T00:00:00Z",
        },
      ],
    };
    const perfil = aPerfilPublico(contaminada);
    expect(perfil).not.toBeNull();
    expect(Object.keys(perfil!).sort()).toEqual(
      ["estadoHabilitacion", "formacion", "fotoUrl", "id", "matricula", "nombreCompleto"].sort(),
    );
    const item = perfil!.formacion[0]!;
    // La formación pública no expone el id del respaldo ni el estado de validación.
    expect(item).not.toHaveProperty("documentoId");
    expect(item).not.toHaveProperty("estadoValidacion");
    expect(item).not.toHaveProperty("validadaEn");
    expect(item.tipo).toBe("especializacion");
  });

  it("devuelve null si falta la forma mínima", () => {
    expect(aPerfilPublico(null)).toBeNull();
    expect(aPerfilPublico({})).toBeNull();
    expect(
      aPerfilPublico({ id: "x", nombreCompleto: "Ana Ejemplo", estadoHabilitacion: "habilitado" }),
    ).toBeNull();
    expect(
      aPerfilPublico({
        id: "x",
        nombreCompleto: "Ana Ejemplo",
        matricula: "MP-0001",
        estadoHabilitacion: "inventado",
      }),
    ).toBeNull();
  });

  it("tolera una respuesta sin formación", () => {
    const perfil = aPerfilPublico({
      id: "x",
      nombreCompleto: "Ana Ejemplo",
      matricula: "MP-0001",
      estadoHabilitacion: "pendiente",
    });
    expect(perfil?.formacion).toEqual([]);
  });
});

describe("formacionInternaDe", () => {
  it("normaliza la lista plana del backend conservando todos los campos", () => {
    const formacion = formacionInternaDe([
      {
        id: "f1",
        tipo: "diploma",
        titulo: "Podólogo Universitario",
        institucion: "Universidad Ejemplo",
        fecha: null,
        anio: 2017,
        horas: null,
        detalle: null,
        documentoId: "doc-1",
        tieneRespaldo: true,
        estadoValidacion: "validada",
        validadaEn: "2026-01-10T00:00:00Z",
      },
      {
        id: "f2",
        tipo: "curso",
        titulo: "Curso de ortesis",
        institucion: "Instituto Ejemplo",
        fecha: "2024-05-20",
        anio: null,
        horas: 20,
        detalle: null,
        documentoId: null,
        tieneRespaldo: false,
      },
    ]);
    expect(formacion).toHaveLength(2);
    const [diploma, curso] = formacion;
    expect(diploma!.tipo).toBe("diploma");
    expect(diploma!.estadoValidacion).toBe("validada");
    expect(curso!.horas).toBe(20);
    // Sin estadoValidacion en la respuesta, el valor seguro es pendiente.
    expect(curso!.estadoValidacion).toBe("pendiente");
  });

  it("tolera el enum heredado en la ventana de migración sin inventar especializaciones", () => {
    const formacion = formacionInternaDe([
      { id: "f1", tipo: "titulo", titulo: "Podóloga", institucion: "X" },
      { id: "f2", tipo: "certificacion", titulo: "Certificación ejemplo", institucion: "X" },
      { id: "f3", tipo: "inventado", titulo: "Otra cosa", institucion: "X" },
    ]);
    expect(formacion[0]!.tipo).toBe("diploma");
    expect(formacion[1]!.tipo).toBe("otro");
    expect(formacion[2]!.tipo).toBe("otro");
  });

  it("descarta ítems sin forma mínima y acepta `nombre` heredado como título", () => {
    const formacion = formacionInternaDe([
      { tipo: "curso", titulo: "Sin id" },
      { id: "f1", nombre: "Curso con nombre heredado", tipo: "curso" },
      "no es un objeto",
    ]);
    expect(formacion).toHaveLength(1);
    expect(formacion[0]!.titulo).toBe("Curso con nombre heredado");
  });
});

describe("formacionPublicaDe", () => {
  it("quita documentoId y estado de validación y conserva tieneRespaldo", () => {
    const publica = formacionPublicaDe([
      {
        id: "f1",
        tipo: "especializacion",
        titulo: "Especialización en pie diabético",
        institucion: "Universidad Ejemplo",
        documentoId: "doc-secreto",
        estadoValidacion: "validada",
        validadaEn: "2026-01-10T00:00:00Z",
      },
    ]);
    expect(publica).toHaveLength(1);
    const item = publica[0]!;
    expect(item).not.toHaveProperty("documentoId");
    expect(item).not.toHaveProperty("estadoValidacion");
    expect(item).not.toHaveProperty("validadaEn");
    expect(item.tieneRespaldo).toBe(true);
    expect(item.tipo).toBe("especializacion");
  });
});

describe("ordenarFormacion", () => {
  it("ordena especializaciones primero y dentro de cada tipo por fecha descendente", () => {
    const items = [
      item({ id: "c1", titulo: "Curso reciente", tipo: "curso", fecha: "2024-05-20" }),
      item({ id: "e1", titulo: "Especialización B", tipo: "especializacion", anio: 2021 }),
      item({ id: "d1", titulo: "Diploma", tipo: "diploma", anio: 2018 }),
      item({ id: "e2", titulo: "Especialización A", tipo: "especializacion", anio: 2023 }),
      item({ id: "o1", titulo: "Otro", tipo: "otro" }),
      item({ id: "c2", titulo: "Curso viejo", tipo: "curso", fecha: "2022-01-10" }),
    ];
    const ordenados = ordenarFormacion(items);
    expect(ordenados.map((i) => i.id)).toEqual(["e2", "e1", "d1", "c1", "c2", "o1"]);
  });

  it("desempata por título dentro del mismo tipo y fecha, y no muta la entrada", () => {
    const items = [
      item({ id: "b", titulo: "Beta", tipo: "curso" }),
      item({ id: "a", titulo: "Alfa", tipo: "curso" }),
    ];
    const original = [...items];
    const ordenados = ordenarFormacion(items);
    expect(ordenados.map((i) => i.id)).toEqual(["a", "b"]);
    expect(items).toEqual(original);
  });
});

describe("tituloPrincipal", () => {
  it("elige el diploma de año más antiguo", () => {
    const formacion = [
      item({ id: "d1", titulo: "Podóloga Universitaria", tipo: "diploma", anio: 2019 }),
      item({ id: "d2", titulo: "Técnica en Podología", tipo: "diploma", anio: 2015 }),
      item({ id: "e1", titulo: "Especialización", tipo: "especializacion", anio: 2010 }),
    ];
    expect(tituloPrincipal(formacion)).toBe("Técnica en Podología");
  });

  it("devuelve null sin diplomas, aunque haya especializaciones", () => {
    expect(
      tituloPrincipal([item({ id: "e1", titulo: "Esp.", tipo: "especializacion" })]),
    ).toBeNull();
    expect(tituloPrincipal([])).toBeNull();
    expect(tituloPrincipal(null)).toBeNull();
  });
});
