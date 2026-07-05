import { supabase, supabaseFunctionsUrl } from "./supabase";

export interface PatientDocument {
  id: string;
  patient_id: string;
  file_name: string;
  content_type: string;
  file_size: number;
  document_type: string;
  created_at: string;
}

async function requestDocuments<T>(path: string, options: RequestInit = {}) {
  if (!supabase || !supabaseFunctionsUrl) throw new Error("Supabase is not configured.");

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) throw new Error("You must be signed in to manage documents.");

  const response = await fetch(`${supabaseFunctionsUrl}/documents${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message ?? "Document request failed.");
  return body.data as T;
}

export function listPatientDocuments(patientId: string) {
  return requestDocuments<PatientDocument[]>(`/patient/${patientId}`);
}

export function createSignedDownload(bucket: string, storagePath: string) {
  return requestDocuments<{ signedUrl: string }>("/signed-download", {
    method: "POST",
    body: JSON.stringify({ bucket, storagePath }),
  });
}

export function createSignedUpload(input: {
  bucket: string;
  patientId?: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  documentType: string;
}) {
  return requestDocuments<{
    bucket: string;
    storagePath: string;
    token: string;
    signedUrl: string;
    metadata: {
      patientId: string;
      fileName: string;
      contentType: string;
      fileSize: number;
      documentType: string;
    };
  }>("/signed-upload", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function saveDocumentMetadata(input: {
  bucket: string;
  storagePath: string;
  patientId?: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  documentType: string;
}) {
  return requestDocuments<PatientDocument>("/metadata", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

