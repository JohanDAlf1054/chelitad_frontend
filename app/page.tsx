"use client";

import { useEffect, useState } from "react";
import { RecordsTable } from "@/components/RecordsTable";
import { CreateRecordDialog } from "@/components/CreateRecordDialog";
import type { Record } from "@/types/record";
import { getAllRecords } from "@/lib/records.service";
import { toast } from "@/components/ui/sonner";

const PAGE_SIZE = 5;

export default function Home() {
  const [records, setRecords] = useState<Record[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const fetchRecords = (p: number) => {
    getAllRecords(p, PAGE_SIZE)
      .then((response) => {
        setRecords(response.data);
        setTotal(response.total);
      })
      .catch((error) => {
        console.error("No se pudieron obtener los registros.", error);
        toast.error("No se pudieron obtener los registros.");
      });
  };

  useEffect(() => {
    fetchRecords(page);
  }, [page]);

  const handleRecordCreated = (record: Record) => {
    fetchRecords(page);
    void record;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">
              Registros
            </h1>
            <p className="mt-1 text-muted-foreground">
              Gestiona tus registros y descarga reportes en PDF.
            </p>
          </div>
          <CreateRecordDialog onCreated={handleRecordCreated} />
        </div>

        {/* Counter badge */}
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary font-display">
            {total} {total === 1 ? "registro" : "registros"}
          </span>
        </div>

        {/* Table */}
        <RecordsTable
          records={records}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
