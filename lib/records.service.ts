import type { Record, ResponseApiCreateRecord, ResponseApiGetAll, ResponseApiGetPdf } from "@/types/record";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const getAllRecords = async (page: number = 1, pageSize: number = 5): Promise<ResponseApiGetAll> => {
    const res = await fetch(`${BASE_URL}/get-all?page=${page}&page_size=${pageSize}`);
    if (!res.ok) throw new Error(`Error ${res.status}`);
    return res.json();
}

export const sendRecord = async (record: Omit<Record, "id">): Promise<ResponseApiCreateRecord> => {
    return fetch(`${BASE_URL}/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(record),
    }).then((res) => {
        if (!res.ok) throw new Error(`Error ${res.status}`);
        return res.json();
    });
};

export const getRecordPdf = async (id: string): Promise<Blob> => {
    const res = await fetch(`${BASE_URL}/get/${id}`, {
        method: "GET",
    });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data: ResponseApiGetPdf = await res.json();
    const binary = atob(data.document_b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new Blob([bytes], { type: "application/pdf" });
};