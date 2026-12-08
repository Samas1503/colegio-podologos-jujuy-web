import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "@/app/(publico)/page";

describe("portada", () => {
  it("nombra al Colegio y ofrece las tres acciones principales", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Colegio de Podólogos de la Provincia de Jujuy/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver profesionales habilitados" })).toHaveAttribute(
      "href",
      "/padron",
    );
    expect(screen.getByRole("link", { name: "Verificar una matrícula" })).toHaveAttribute(
      "href",
      "/verificar",
    );
    expect(screen.getByRole("link", { name: "Reservar un turno" })).toHaveAttribute(
      "href",
      "/reservar",
    );
  });
});
