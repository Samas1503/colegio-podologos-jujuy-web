import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ContenidoMarkdown, urlSegura } from "@/components/contenido/markdown";

afterEach(cleanup);

describe("Markdown del portal", () => {
  it("no renderiza HTML crudo ni enlaces javascript:", () => {
    const { container } = render(
      <ContenidoMarkdown
        texto={"Hola <script>alert(1)</script> [x](javascript:alert(1)) <b>y</b>"}
      />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.querySelector('a[href^="javascript"]')).toBeNull();
  });

  it("marca los enlaces externos y baja los títulos a h2", () => {
    render(<ContenidoMarkdown texto={"# Título\n\n[Fuente](https://ejemplo.invalid/ley)"} />);
    expect(screen.getByRole("heading", { level: 2, name: "Título" })).toBeInTheDocument();
    const enlace = screen.getByRole("link", { name: /Fuente/ });
    expect(enlace).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("filtra URLs", () => {
    expect(urlSegura("javascript:alert(1)")).toBe("");
    expect(urlSegura("data:text/html,x")).toBe("");
    expect(urlSegura("//ejemplo.invalid")).toBe("");
    expect(urlSegura("/padron")).toBe("/padron");
    expect(urlSegura("https://ejemplo.invalid")).toBe("https://ejemplo.invalid");
  });
});
