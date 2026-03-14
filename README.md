# Chelita Frontend

Aplicación web para la gestión de registros de personas. Permite crear, visualizar y descargar en PDF los registros almacenados en un backend externo.

## Funcionalidades principales

- **Listado de registros** — tabla paginada con los datos de cada persona (nombre, apellido, teléfono y correo).
- **Creación de registros** — formulario con validación en tiempo real para agregar nuevas personas (nombre, apellido, edad, teléfono y correo).
- **Descarga en PDF** — generación y descarga del documento PDF de cada registro directamente desde la tabla.
- **Tema claro/oscuro** — soporte de modo oscuro basado en las preferencias del sistema.

## Stack tecnológico

| Área            | Tecnología                                  |
| --------------- | ------------------------------------------- |
| Framework       | [Next.js 16](https://nextjs.org) + React 19 |
| Estilos         | Tailwind CSS 4                              |
| Componentes UI  | Radix UI + shadcn/ui                        |
| Formularios     | React Hook Form + Zod                       |
| Estado servidor | TanStack Query                              |
| Notificaciones  | Sonner                                      |
| Pruebas         | Jest + Testing Library                      |

## Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con la URL del backend:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Pruebas unitarias

```bash
# Ejecutar todas las pruebas
npm test

# Modo interactivo (watch)
npm run test:watch

# Con reporte de cobertura
npm run test:coverage
```

Las pruebas cubren: esquema de validación Zod, servicios de API (fetch mock), componente `RecordsTable`, componente `CreateRecordDialog` y el componente `Providers`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
