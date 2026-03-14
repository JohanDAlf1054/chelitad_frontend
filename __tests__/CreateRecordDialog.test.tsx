import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateRecordDialog } from "@/components/CreateRecordDialog";
import * as recordsService from "@/lib/records.service";

// Mock sonner
jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock del servicio
jest.mock("@/lib/records.service", () => ({
  sendRecord: jest.fn(),
}));

const mockOnCreated = jest.fn();

const openDialog = async () => {
  const user = userEvent.setup();
  render(<CreateRecordDialog onCreated={mockOnCreated} />);
  await user.click(screen.getByRole("button", { name: /nuevo registro/i }));
  return user;
};

describe("CreateRecordDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Apertura y cierre ──────────────────────────────────────────────────────
  it("renderiza el botón 'Nuevo Registro'", () => {
    render(<CreateRecordDialog onCreated={mockOnCreated} />);
    expect(
      screen.getByRole("button", { name: /nuevo registro/i })
    ).toBeInTheDocument();
  });

  it("abre el diálogo al hacer clic en el botón", async () => {
    await openDialog();
    expect(screen.getByText("Crear Registro")).toBeInTheDocument();
  });

  it("muestra todos los campos del formulario", async () => {
    await openDialog();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
    expect(screen.getByLabelText("Apellido")).toBeInTheDocument();
    expect(screen.getByLabelText("Edad")).toBeInTheDocument();
    expect(screen.getByLabelText("Teléfono")).toBeInTheDocument();
    expect(screen.getByLabelText("Correo")).toBeInTheDocument();
  });

  // ── Validación del formulario ──────────────────────────────────────────────
  it("muestra errores de validación al enviar el formulario vacío", async () => {
    const user = await openDialog();
    await user.click(screen.getByRole("button", { name: /guardar/i }));

    await waitFor(() => {
      expect(screen.getByText("El nombre es obligatorio")).toBeInTheDocument();
      expect(screen.getByText("El apellido es obligatorio")).toBeInTheDocument();
      expect(screen.getByText("El teléfono es obligatorio")).toBeInTheDocument();
      expect(screen.getByText("El correo es obligatorio")).toBeInTheDocument();
    });
  });

  it("muestra error de correo inválido", async () => {
    const user = await openDialog();
    // fireEvent.change registra el valor en react-hook-form sin disparar
    // la validación nativa HTML5 (type="email"), y fireEvent.submit
    // envía el formulario directamente evitando la constraint validation de JSDOM
    const correoInput = screen.getByLabelText("Correo");
    fireEvent.change(correoInput, { target: { value: "no-es-correo" } });
    fireEvent.submit(correoInput.closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("Correo inválido")).toBeInTheDocument();
    });
    void user;
  });

  it("muestra error de teléfono inválido", async () => {
    const user = await openDialog();
    await user.type(screen.getByLabelText("Teléfono"), "1234567890");
    await user.click(screen.getByRole("button", { name: /guardar/i }));

    await waitFor(() => {
      expect(
        screen.getByText("El teléfono debe iniciar con 3 y tener 10 dígitos")
      ).toBeInTheDocument();
    });
  });

  // ── Envío exitoso ──────────────────────────────────────────────────────────
  it("llama onCreated y cierra el diálogo al enviar datos válidos", async () => {
    const { toast } = require("sonner");
    (recordsService.sendRecord as jest.Mock).mockResolvedValueOnce({
      success: true,
      message: "Creado",
      document_code: "DOC-123",
    });

    const user = await openDialog();

    await user.type(screen.getByLabelText("Nombre"), "Carlos");
    await user.type(screen.getByLabelText("Apellido"), "García");
    await user.clear(screen.getByLabelText("Edad"));
    await user.type(screen.getByLabelText("Edad"), "25");
    await user.type(screen.getByLabelText("Teléfono"), "3151234567");
    await user.type(screen.getByLabelText("Correo"), "carlos@example.com");

    await user.click(screen.getByRole("button", { name: /guardar/i }));

    await waitFor(() => {
      expect(recordsService.sendRecord).toHaveBeenCalledTimes(1);
      expect(mockOnCreated).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "DOC-123",
          nombre: "Carlos",
          apellido: "García",
          edad: 25,
          telefono: "3151234567",
          correo: "carlos@example.com",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Registro creado exitosamente");
    });

    // El diálogo debe cerrarse
    await waitFor(() => {
      expect(screen.queryByText("Crear Registro")).not.toBeInTheDocument();
    });
  });

  // ── Error en el envío ──────────────────────────────────────────────────────
  it("muestra toast de error cuando el servicio falla", async () => {
    const { toast } = require("sonner");
    (recordsService.sendRecord as jest.Mock).mockRejectedValueOnce(
      new Error("Server error")
    );

    const user = await openDialog();

    await user.type(screen.getByLabelText("Nombre"), "Carlos");
    await user.type(screen.getByLabelText("Apellido"), "García");
    await user.clear(screen.getByLabelText("Edad"));
    await user.type(screen.getByLabelText("Edad"), "25");
    await user.type(screen.getByLabelText("Teléfono"), "3151234567");
    await user.type(screen.getByLabelText("Correo"), "carlos@example.com");

    await user.click(screen.getByRole("button", { name: /guardar/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("No se pudo crear el registro.");
    });

    // El diálogo permanece abierto
    expect(screen.getByText("Crear Registro")).toBeInTheDocument();
  });
});
