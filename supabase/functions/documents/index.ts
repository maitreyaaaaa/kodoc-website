import { createClient } from "https://esm.sh/@supabase/supabase-js@2.107.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
};

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const buckets = new Set(["patient-documents", "clinic-assets", "generated-documents"]);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function error(status: number, code: string, message: string) {
  return json(status, { error: { code, message } });
}

function requireEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} missing`);
  return value;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  let userClient;
  let adminClient;
  try {
    const supabaseUrl = requireEnv("SUPABASE_URL");
    const anonKey = requireEnv("SUPABASE_ANON_KEY");
    const serviceRole = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) return error(401, "unauthorized", "Missing Authorization header.");
    userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false },
    });
    adminClient = createClient(supabaseUrl, serviceRole, { auth: { persistSession: false } });
  } catch (_envError) {
    return error(500, "missing_env", "Supabase function environment is not configured.");
  }

  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) return error(401, "unauthorized", "Invalid or expired session.");

  const { data: actor } = await adminClient
    .from("users")
    .select("id, clinic_id, roles, full_name, account_status, is_active")
    .eq("id", user.id)
    .single();

  if (!actor?.clinic_id || actor.account_status !== "active" || !actor.is_active) {
    return error(403, "forbidden", "Active clinic account required.");
  }

  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);
  const idx = parts.findIndex((part) => part === "documents");
  const rest = idx >= 0 ? parts.slice(idx + 1) : [];

  if (request.method === "GET" && rest[0] === "patient" && rest[1]) {
    const patientId = rest[1];
    const { data, error: listError } = await adminClient
      .from("patient_documents")
      .select("id, patient_id, file_name, content_type, file_size, document_type, created_at")
      .eq("clinic_id", actor.clinic_id)
      .eq("patient_id", patientId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (listError) return error(500, "list_failed", "Could not list documents.");
    return json(200, { data });
  }

  if (request.method === "POST" && rest[0] === "signed-upload") {
    const body = await request.json().catch(() => null);
    const bucket = typeof body?.bucket === "string" ? body.bucket : "patient-documents";
    const patientId = typeof body?.patientId === "string" ? body.patientId : "";
    const fileName = typeof body?.fileName === "string" ? body.fileName : "";
    const contentType = typeof body?.contentType === "string" ? body.contentType : "";
    const fileSize = Number(body?.fileSize ?? 0);
    const documentType = typeof body?.documentType === "string" ? body.documentType : "medical_record";

    if (!buckets.has(bucket) || !fileName || !allowedTypes.has(contentType)) {
      return error(422, "validation_error", "Unsupported bucket, file name, or file type.");
    }
    if (fileSize <= 0 || fileSize > 10 * 1024 * 1024) {
      return error(422, "file_too_large", "Files must be 10 MB or smaller.");
    }
    if (bucket === "patient-documents" && !patientId) {
      return error(422, "validation_error", "Patient document uploads require patientId.");
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
    const storagePath =
      bucket === "patient-documents"
        ? `${actor.clinic_id}/${patientId}/${crypto.randomUUID()}-${safeName}`
        : `${actor.clinic_id}/${crypto.randomUUID()}-${safeName}`;

    const { data: signed, error: signedError } = await adminClient.storage
      .from(bucket)
      .createSignedUploadUrl(storagePath);
    if (signedError || !signed) return error(500, "signed_url_failed", "Could not create upload URL.");

    return json(201, {
      data: {
        bucket,
        storagePath,
        token: signed.token,
        signedUrl: signed.signedUrl,
        metadata: { patientId, fileName, contentType, fileSize, documentType },
      },
    });
  }

  if (request.method === "POST" && rest[0] === "metadata") {
    const body = await request.json().catch(() => null);
    const bucket = typeof body?.bucket === "string" ? body.bucket : "";
    const storagePath = typeof body?.storagePath === "string" ? body.storagePath : "";
    const fileName = typeof body?.fileName === "string" ? body.fileName : "";
    const contentType = typeof body?.contentType === "string" ? body.contentType : "";
    const fileSize = Number(body?.fileSize ?? 0);
    const patientId = typeof body?.patientId === "string" ? body.patientId : "";
    const documentType = typeof body?.documentType === "string" ? body.documentType : "medical_record";

    if (!buckets.has(bucket) || !storagePath.startsWith(`${actor.clinic_id}/`) || !fileName || !allowedTypes.has(contentType)) {
      return error(422, "validation_error", "Invalid document metadata.");
    }

    const table = bucket === "patient-documents" ? "patient_documents" : "clinic_documents";
    const insertBody =
      bucket === "patient-documents"
        ? { clinic_id: actor.clinic_id, patient_id: patientId, uploaded_by: actor.id, bucket, storage_path: storagePath, file_name: fileName, content_type: contentType, file_size: fileSize, document_type: documentType }
        : { clinic_id: actor.clinic_id, uploaded_by: actor.id, bucket, storage_path: storagePath, file_name: fileName, content_type: contentType, file_size: fileSize, document_type: documentType };

    const { data, error: insertError } = await adminClient.from(table).insert(insertBody).select("*").single();
    if (insertError) return error(500, "metadata_failed", "Could not save document metadata.");
    return json(201, { data });
  }

  if (request.method === "POST" && rest[0] === "signed-download") {
    const body = await request.json().catch(() => null);
    const bucket = typeof body?.bucket === "string" ? body.bucket : "";
    const storagePath = typeof body?.storagePath === "string" ? body.storagePath : "";
    if (!buckets.has(bucket) || !storagePath.startsWith(`${actor.clinic_id}/`)) {
      return error(403, "forbidden", "Document is outside your clinic.");
    }
    const { data, error: signedError } = await adminClient.storage.from(bucket).createSignedUrl(storagePath, 60 * 10);
    if (signedError || !data) return error(500, "signed_url_failed", "Could not create download URL.");
    return json(200, { data });
  }

  if (request.method === "DELETE" && rest[0]) {
    const documentId = rest[0];
    const { data, error: updateError } = await adminClient
      .from("patient_documents")
      .update({ is_active: false })
      .eq("id", documentId)
      .eq("clinic_id", actor.clinic_id)
      .select("id")
      .single();
    if (updateError || !data) return error(404, "not_found", "Document was not found.");
    return json(200, { data });
  }

  return error(404, "not_found", "Endpoint not found.");
});

