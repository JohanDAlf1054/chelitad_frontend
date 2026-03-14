import { recordSchema } from "@/validations/record.schema";

describe("recordSchema", () => {
    const validData = {
        nombre: "Juan",
        apellido: "Pérez",
        edad: 28,
        telefono: "3001234567",
        correo: "juan@example.com",
    };

    // ── nombre ─────────────────────────────────────────────────────────────────
    describe("nombre", () => {
        it("acepta un nombre válido", () => {
            expect(recordSchema.safeParse(validData).success).toBe(true);
        });

        it("rechaza nombre vacío", () => {
            const result = recordSchema.safeParse({ ...validData, nombre: "" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("El nombre es obligatorio");
            }
        });

        it("rechaza nombre con más de 50 caracteres", () => {
            const result = recordSchema.safeParse({
                ...validData,
                nombre: "A".repeat(51),
            });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Máximo 50 caracteres");
            }
        });

        it("rechaza nombre con números o caracteres especiales", () => {
            const result = recordSchema.safeParse({ ...validData, nombre: "Juan123" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    "El nombre solo debe contener letras"
                );
            }
        });

        it("acepta nombre con tildes y ñ", () => {
            const result = recordSchema.safeParse({ ...validData, nombre: "María Ñoño" });
            expect(result.success).toBe(true);
        });
    });

    // ── apellido ────────────────────────────────────────────────────────────────
    describe("apellido", () => {
        it("rechaza apellido vacío", () => {
            const result = recordSchema.safeParse({ ...validData, apellido: "" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("El apellido es obligatorio");
            }
        });

        it("rechaza apellido con más de 50 caracteres", () => {
            const result = recordSchema.safeParse({
                ...validData,
                apellido: "A".repeat(51),
            });
            expect(result.success).toBe(false);
        });

        it("rechaza apellido con caracteres especiales", () => {
            const result = recordSchema.safeParse({ ...validData, apellido: "Pérez!" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    "El apellido solo debe contener letras"
                );
            }
        });
    });

    // ── edad ────────────────────────────────────────────────────────────────────
    describe("edad", () => {
        it("acepta edad en rango válido", () => {
            expect(recordSchema.safeParse({ ...validData, edad: 1 }).success).toBe(true);
            expect(recordSchema.safeParse({ ...validData, edad: 100 }).success).toBe(true);
        });

        it("rechaza edad 0", () => {
            const result = recordSchema.safeParse({ ...validData, edad: 0 });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Edad mínima: 1");
            }
        });

        it("rechaza edad mayor a 100", () => {
            const result = recordSchema.safeParse({ ...validData, edad: 101 });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Edad máxima: 100");
            }
        });

        it("rechaza edad decimal", () => {
            const result = recordSchema.safeParse({ ...validData, edad: 25.5 });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Debe ser un número entero");
            }
        });

        it("rechaza edad no numérica", () => {
            const result = recordSchema.safeParse({ ...validData, edad: "abc" as unknown as number });
            expect(result.success).toBe(false);
        });
    });

    // ── telefono ────────────────────────────────────────────────────────────────
    describe("telefono", () => {
        it("acepta teléfono colombiano válido que inicia con 3", () => {
            expect(recordSchema.safeParse({ ...validData, telefono: "3209876543" }).success).toBe(true);
        });

        it("rechaza teléfono vacío", () => {
            const result = recordSchema.safeParse({ ...validData, telefono: "" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("El teléfono es obligatorio");
            }
        });

        it("rechaza teléfono que no inicia con 3", () => {
            const result = recordSchema.safeParse({ ...validData, telefono: "5001234567" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe(
                    "El teléfono debe iniciar con 3 y tener 10 dígitos"
                );
            }
        });

        it("rechaza teléfono con menos de 10 dígitos", () => {
            const result = recordSchema.safeParse({ ...validData, telefono: "300123" });
            expect(result.success).toBe(false);
        });

        it("rechaza teléfono con letras", () => {
            const result = recordSchema.safeParse({ ...validData, telefono: "300abc4567" });
            expect(result.success).toBe(false);
        });
    });

    // ── correo ──────────────────────────────────────────────────────────────────
    describe("correo", () => {
        it("acepta correo válido", () => {
            expect(recordSchema.safeParse({ ...validData, correo: "test@correo.co" }).success).toBe(true);
        });

        it("rechaza correo vacío", () => {
            const result = recordSchema.safeParse({ ...validData, correo: "" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("El correo es obligatorio");
            }
        });

        it("rechaza correo sin @", () => {
            const result = recordSchema.safeParse({ ...validData, correo: "invalido.com" });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Correo inválido");
            }
        });

        it("rechaza correo con más de 100 caracteres", () => {
            const longEmail = `${"a".repeat(90)}@example.com`;
            const result = recordSchema.safeParse({ ...validData, correo: longEmail });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe("Máximo 100 caracteres");
            }
        });
    });
});
