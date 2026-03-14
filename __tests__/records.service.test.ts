// La variable BASE_URL se evalúa en tiempo de importación,
// por eso definimos la variable de entorno ANTES del import.
process.env.NEXT_PUBLIC_BACKEND_URL = "http://localhost:8000";

import { getAllRecords, sendRecord, getRecordPdf } from "@/lib/records.service";

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
    mockFetch.mockClear();
});

describe("getAllRecords", () => {
    it("retorna los registros paginados correctamente", async () => {
        const mockData = {
            success: true,
            total: 2,
            page: 1,
            page_size: 5,
            data: [
                { id: "1", nombre: "Juan", apellido: "Pérez", edad: 28, telefono: "3001234567", correo: "juan@example.com" },
                { id: "2", nombre: "Ana", apellido: "López", edad: 32, telefono: "3109876543", correo: "ana@example.com" },
            ],
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData,
        });

        const result = await getAllRecords(1, 5);

        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining("/get-all?page=1&page_size=5")
        );
        expect(result).toEqual(mockData);
        expect(result.data).toHaveLength(2);
    });

    it("usa los valores por defecto page=1, pageSize=5", async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, total: 0, page: 1, page_size: 5, data: [] }),
        });

        await getAllRecords();

        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining("/get-all?page=1&page_size=5")
        );
    });

    it("lanza error cuando la respuesta no es ok", async () => {
        mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });

        await expect(getAllRecords()).rejects.toThrow("Error 500");
    });

    it("lanza error si fetch falla", async () => {
        mockFetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(getAllRecords()).rejects.toThrow("Network error");
    });
});

// ─── sendRecord ──────────────────────────────────────────────────────────────

describe("sendRecord", () => {
    const newRecord = {
        nombre: "Carlos",
        apellido: "García",
        edad: 25,
        telefono: "3151234567",
        correo: "carlos@example.com",
    };

    it("envía el registro y retorna el document_code", async () => {
        const mockResponse = {
            success: true,
            message: "Registro creado",
            document_code: "DOC-001",
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        const result = await sendRecord(newRecord);

        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining("/create"),
            expect.objectContaining({
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newRecord),
            })
        );
        expect(result.document_code).toBe("DOC-001");
    });

    it("lanza error cuando el servidor responde con error", async () => {
        mockFetch.mockResolvedValueOnce({ ok: false, status: 400 });

        await expect(sendRecord(newRecord)).rejects.toThrow("Error 400");
    });
});

// ─── getRecordPdf ─────────────────────────────────────────────────────────────

describe("getRecordPdf", () => {
    it("retorna un Blob PDF correctamente", async () => {
        // Cadena base64 de 3 bytes: [0x25, 0x50, 0x44] → "%PD"
        const base64 = btoa(String.fromCharCode(0x25, 0x50, 0x44));
        const mockResponse = { success: true, document_b64: base64 };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        const blob = await getRecordPdf("DOC-001");

        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining("/get/DOC-001"),
            expect.objectContaining({ method: "GET" })
        );
        expect(blob).toBeInstanceOf(Blob);
        expect(blob.type).toBe("application/pdf");
    });

    it("lanza error cuando la respuesta no es ok", async () => {
        mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });

        await expect(getRecordPdf("INVALIDO")).rejects.toThrow("Error 404");
    });
});
