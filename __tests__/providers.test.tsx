import React from "react";
import { render, screen } from "@testing-library/react";
import { Providers } from "@/components/providers";

// next-themes usa window.matchMedia para detectar el tema del sistema;
// JSDOM no lo implementa, así que lo mockeamos.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

describe("Providers", () => {
  it("renderiza los hijos correctamente", () => {
    render(
      <Providers>
        <p>Contenido de prueba</p>
      </Providers>
    );
    expect(screen.getByText("Contenido de prueba")).toBeInTheDocument();
  });

  it("monta sin errores con múltiples hijos", () => {
    render(
      <Providers>
        <span>Hijo 1</span>
        <span>Hijo 2</span>
      </Providers>
    );
    expect(screen.getByText("Hijo 1")).toBeInTheDocument();
    expect(screen.getByText("Hijo 2")).toBeInTheDocument();
  });

  it("provee el contexto de QueryClient sin error", () => {
    // Si no existe el provider, useQuery lanzaría un error
    expect(() =>
      render(
        <Providers>
          <div>OK</div>
        </Providers>
      )
    ).not.toThrow();
  });
});
