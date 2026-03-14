import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RecordsTable } from "@/components/RecordsTable";
import * as recordsService from "@/lib/records.service";
import type { Record } from "@/types/record";

// Mock sonner toast
jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock records.service
jest.mock("@/lib/records.service", () => ({
  getRecordPdf: jest.fn(),
}));

const mockRecords: Record[] = [
  {
    id: "1",
    nombre: "Juan",
    apellido: "Pérez",
    edad: 28,
    telefono: "3001234567",
    correo: "juan@example.com",
  },
  {
    id: "2",
    nombre: "Ana",
    apellido: "López",
    edad: 32,
    telefono: "3109876543",
    correo: "ana@example.com",
  },
];

const defaultProps = {
  records: mockRecords,
  page: 1,
  totalPages: 1,
  total: 2,
  onPageChange: jest.fn(),
};

describe("RecordsTable", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Renderizado de tabla ────────────────────────────────────────────────────
  it("muestra los encabezados de la tabla", () => {
    render(<RecordsTable {...defaultProps} />);
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Apellido")).toBeInTheDocument();
    expect(screen.getByText("Teléfono")).toBeInTheDocument();
    expect(screen.getByText("Correo")).toBeInTheDocument();
    expect(screen.getByText("Acciones")).toBeInTheDocument();
  });

  it("renderiza los registros correctamente", () => {
    render(<RecordsTable {...defaultProps} />);
    expect(screen.getByText("Juan")).toBeInTheDocument();
    expect(screen.getByText("Pérez")).toBeInTheDocument();
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("López")).toBeInTheDocument();
    expect(screen.getByText("3001234567")).toBeInTheDocument();
    expect(screen.getByText("juan@example.com")).toBeInTheDocument();
  });

  it("muestra estado vacío cuando no hay registros", () => {
    render(<RecordsTable {...defaultProps} records={[]} />);
    expect(screen.getByText("Sin registros")).toBeInTheDocument();
    expect(
      screen.getByText("Crea tu primer registro con el botón de arriba")
    ).toBeInTheDocument();
  });

  it("muestra un botón PDF por cada registro", () => {
    render(<RecordsTable {...defaultProps} />);
    const pdfButtons = screen.getAllByRole("button", { name: /pdf/i });
    expect(pdfButtons).toHaveLength(mockRecords.length);
  });

  // ── Paginación ─────────────────────────────────────────────────────────────
  it("no muestra paginación cuando totalPages = 1", () => {
    render(<RecordsTable {...defaultProps} totalPages={1} />);
    expect(screen.queryByText("Anterior")).not.toBeInTheDocument();
    expect(screen.queryByText("Siguiente")).not.toBeInTheDocument();
  });

  it("muestra paginación cuando totalPages > 1", () => {
    render(<RecordsTable {...defaultProps} totalPages={3} total={15} />);
    expect(screen.getByText("Anterior")).toBeInTheDocument();
    expect(screen.getByText("Siguiente")).toBeInTheDocument();
  });

  it("deshabilita 'Anterior' en la primera página", () => {
    render(<RecordsTable {...defaultProps} page={1} totalPages={3} total={15} />);
    const anterior = screen.getByRole("button", { name: /anterior/i });
    expect(anterior).toBeDisabled();
  });

  it("deshabilita 'Siguiente' en la última página", () => {
    render(<RecordsTable {...defaultProps} page={3} totalPages={3} total={15} />);
    const siguiente = screen.getByRole("button", { name: /siguiente/i });
    expect(siguiente).toBeDisabled();
  });

  it("llama onPageChange con la página anterior al hacer clic en 'Anterior'", () => {
    const onPageChange = jest.fn();
    render(
      <RecordsTable
        {...defaultProps}
        page={2}
        totalPages={3}
        total={15}
        onPageChange={onPageChange}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /anterior/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("llama onPageChange con la página siguiente al hacer clic en 'Siguiente'", () => {
    const onPageChange = jest.fn();
    render(
      <RecordsTable
        {...defaultProps}
        page={2}
        totalPages={3}
        total={15}
        onPageChange={onPageChange}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /siguiente/i }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("muestra la información de página correctamente", () => {
    render(<RecordsTable {...defaultProps} page={2} totalPages={3} total={15} />);
    expect(screen.getByText(/Página 2 de 3/)).toBeInTheDocument();
    expect(screen.getByText(/15 registros/)).toBeInTheDocument();
  });

  // ── Descarga de PDF ────────────────────────────────────────────────────────
  it("descarga el PDF correctamente al hacer clic en el botón", async () => {
    const mockBlob = new Blob(["pdf content"], { type: "application/pdf" });
    (recordsService.getRecordPdf as jest.Mock).mockResolvedValueOnce(mockBlob);

    const mockUrl = "blob:http://localhost/fake-url";
    URL.createObjectURL = jest.fn().mockReturnValue(mockUrl);
    URL.revokeObjectURL = jest.fn();

    render(<RecordsTable {...defaultProps} />);
    const [firstPdfButton] = screen.getAllByRole("button", { name: /pdf/i });
    fireEvent.click(firstPdfButton);

    await waitFor(() => {
      expect(recordsService.getRecordPdf).toHaveBeenCalledWith("1");
      expect(URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);
    });
  });

  it("muestra toast de error cuando falla la descarga del PDF", async () => {
    const { toast } = require("sonner");
    (recordsService.getRecordPdf as jest.Mock).mockRejectedValueOnce(
      new Error("Network error")
    );

    render(<RecordsTable {...defaultProps} />);
    const [firstPdfButton] = screen.getAllByRole("button", { name: /pdf/i });
    fireEvent.click(firstPdfButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "No se pudo descargar el PDF. Verifica la conexión con el backend."
      );
    });
  });
});
