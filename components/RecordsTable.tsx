"use client";


import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Download, Users } from "lucide-react";
import { toast } from "sonner";
import type { Record } from "@/types/record";
import { getRecordPdf } from "@/lib/records.service";

interface RecordsTableProps {
  records: Record[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function RecordsTable({ records, page, totalPages, total, onPageChange }: RecordsTableProps) {

  const handleDownloadPdf = async (record: Record) => {
    try {
      const blob = await getRecordPdf(record.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${record.nombre}_${record.apellido}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF descargado");
    } catch {
      toast.error("No se pudo descargar el PDF. Verifica la conexión con el backend.");
    }
  };

  return (
    <>
    <div className="overflow-hidden rounded-xl border border-border shadow-lg">
      <Table>
        <TableHeader>
          <TableRow className="bg-table-header hover:bg-table-header">
            <TableHead className="text-table-header-foreground font-display font-semibold text-sm tracking-wide uppercase">
              Nombre
            </TableHead>
            <TableHead className="text-table-header-foreground font-display font-semibold text-sm tracking-wide uppercase">
              Apellido
            </TableHead>
            <TableHead className="text-table-header-foreground font-display font-semibold text-sm tracking-wide uppercase">
              Teléfono
            </TableHead>
            <TableHead className="text-table-header-foreground font-display font-semibold text-sm tracking-wide uppercase">
              Correo
            </TableHead>
            <TableHead className="text-table-header-foreground font-display font-semibold text-sm tracking-wide uppercase text-center">
              Acciones
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-40 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Users className="h-10 w-10 opacity-40" />
                  <p className="font-display text-lg">Sin registros</p>
                  <p className="text-sm">Crea tu primer registro con el botón de arriba</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            records.map((record, index) => (
              <TableRow
                key={record.id}
                className={`transition-colors hover:bg-table-row-hover ${index % 2 === 1 ? "bg-table-stripe" : ""
                  }`}
              >
                <TableCell className="font-medium">{record.nombre}</TableCell>
                <TableCell>{record.apellido}</TableCell>
                <TableCell className="font-mono text-sm">{record.telefono}</TableCell>
                <TableCell className="text-sm">{record.correo}</TableCell>
                <TableCell className="text-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                    onClick={() => handleDownloadPdf(record)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>

    {/* Pagination */}
    {totalPages > 1 && (
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Página {page} de {totalPages} &bull; {total} registros
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )}
    </>
  );
}
