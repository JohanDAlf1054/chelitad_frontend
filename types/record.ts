export interface ResponseApiGetAll {
  success: boolean;
  total: number;
  page: number;
  page_size: number;
  data: Record[];
}

export interface ResponseApiCreateRecord {
  success: boolean;
  message: string;
  document_code: string;
}

export interface ResponseApiGetPdf {
  success: boolean;
  document_b64: string;
}

export interface Record {
  id: string;
  nombre: string;
  apellido: string;
  edad: number;
  telefono: string;
  correo: string;
}
