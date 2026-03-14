import { z } from "zod";

export const recordSchema = z.object({
    nombre: z
        .string()
        .trim()
        .nonempty("El nombre es obligatorio")
        .max(50, "Máximo 50 caracteres")
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/, "El nombre solo debe contener letras"),
    apellido: z
        .string()
        .trim()
        .nonempty("El apellido es obligatorio")
        .max(50, "Máximo 50 caracteres")
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/, "El apellido solo debe contener letras"),
    edad: z
        .number({ error: "Ingresa una edad válida" })
        .int("Debe ser un número entero")
        .min(1, "Edad mínima: 1")
        .max(100, "Edad máxima: 100"),
    telefono: z
        .string()
        .trim()
        .nonempty("El teléfono es obligatorio")
        .regex(/^3\d{9}$/, "El teléfono debe iniciar con 3 y tener 10 dígitos"),
    correo: z
        .string()
        .trim()
        .nonempty("El correo es obligatorio")
        .email("Correo inválido")
        .max(100, "Máximo 100 caracteres"),
});

export type RecordForm = z.infer<typeof recordSchema>;
