"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Record } from "@/types/record";
import { sendRecord } from "@/lib/records.service";
import { recordSchema, type RecordForm } from "@/validations/record.schema";

interface CreateRecordDialogProps {
  onCreated: (record: Record) => void;
}

export function CreateRecordDialog({ onCreated }: CreateRecordDialogProps) {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RecordForm>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      edad: undefined as unknown as number,
      telefono: "",
      correo: "",
    },
  });

  const onSubmit = async (data: RecordForm) => {
    try {
      const response = await sendRecord(data);
      const newRecord: Record = {
        id: response.document_code,
        nombre: data.nombre,
        apellido: data.apellido,
        edad: data.edad,
        telefono: data.telefono,
        correo: data.correo,
      };
      onCreated(newRecord);
      toast.success("Registro creado exitosamente");
      reset();
      setOpen(false);
    } catch (error) {
      console.error("No se pudo crear el registro.", error);
      toast.error("No se pudo crear el registro.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 font-display font-semibold">
          <Plus className="h-4 w-4" />
          Nuevo Registro
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Crear Registro</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" placeholder="Ej: Juan" {...register("nombre")} />
            {errors.nombre && (
              <p className="text-sm text-destructive">{errors.nombre.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apellido">Apellido</Label>
            <Input id="apellido" placeholder="Ej: Pérez" {...register("apellido")} />
            {errors.apellido && (
              <p className="text-sm text-destructive">{errors.apellido.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edad">Edad</Label>
            <Input
              id="edad"
              type="number"
              placeholder="Ej: 28"
              {...register("edad", { valueAsNumber: true })}
            />
            {errors.edad && (
              <p className="text-sm text-destructive">{errors.edad.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input
              id="telefono"
              placeholder="Ej: 3123456789"
              {...register("telefono")}
            />
            {errors.telefono && (
              <p className="text-sm text-destructive">{errors.telefono.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="correo">Correo</Label>
            <Input
              id="correo"
              type="email"
              placeholder="Ej: juan@email.com"
              {...register("correo")}
            />
            {errors.correo && (
              <p className="text-sm text-destructive">{errors.correo.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setOpen(false);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
