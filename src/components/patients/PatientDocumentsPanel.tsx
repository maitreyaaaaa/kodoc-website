import { ChangeEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Upload } from "lucide-react";
import {
  createSignedUpload,
  listPatientDocuments,
  saveDocumentMetadata,
} from "../../lib/documentsApi";
import { validateUploadFile } from "../../lib/documentValidation";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

interface PatientDocumentsPanelProps {
  patientId: string;
  patientName: string;
}

export function PatientDocumentsPanel({ patientId, patientName }: PatientDocumentsPanelProps) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const documentsQuery = useQuery({
    queryKey: ["patient-documents", patientId],
    enabled: isSupabaseConfigured && Boolean(patientId),
    queryFn: () => listPatientDocuments(patientId),
  });

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setMessage("");
    setError("");

    if (!file) return;
    const validation = validateUploadFile({ contentType: file.type, fileSize: file.size });
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError("Document upload requires Supabase configuration.");
      return;
    }

    try {
      const signed = await createSignedUpload({
        bucket: "patient-documents",
        patientId,
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
        documentType: "medical_record",
      });
      const { error: uploadError } = await supabase.storage
        .from(signed.bucket)
        .uploadToSignedUrl(signed.storagePath, signed.token, file);
      if (uploadError) throw uploadError;
      await saveDocumentMetadata({
        bucket: signed.bucket,
        storagePath: signed.storagePath,
        patientId,
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
        documentType: "medical_record",
      });
      await queryClient.invalidateQueries({ queryKey: ["patient-documents", patientId] });
      setMessage(`${file.name} uploaded.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    }
  }

  return (
    <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-clinic-ink">Documents</h2>
          <p className="mt-1 text-sm text-clinic-muted">{patientName}</p>
        </div>
        <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md bg-clinic-teal px-3 text-xs font-semibold text-white">
          <Upload className="size-4" aria-hidden="true" />
          Upload
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => void handleUpload(event)}
          />
        </label>
      </div>

      {!isSupabaseConfigured ? (
        <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Uploads are disabled in demo mode until Supabase env values are added.
        </p>
      ) : null}
      {message ? <p className="mt-4 rounded-md bg-teal-50 p-3 text-sm text-clinic-teal">{message}</p> : null}
      {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <div className="mt-4 space-y-2">
        {(documentsQuery.data ?? []).map((document) => (
          <article key={document.id} className="flex items-center gap-3 rounded-md border border-clinic-line p-3">
            <FileText className="size-4 text-clinic-teal" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-clinic-ink">{document.file_name}</p>
              <p className="text-xs text-clinic-muted">
                {document.content_type} - {Math.ceil(document.file_size / 1024)} KB
              </p>
            </div>
          </article>
        ))}
        {isSupabaseConfigured && !documentsQuery.isLoading && !documentsQuery.data?.length ? (
          <p className="rounded-md bg-slate-50 p-3 text-sm text-clinic-muted">No documents uploaded yet.</p>
        ) : null}
      </div>
    </section>
  );
}
