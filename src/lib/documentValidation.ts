export const acceptedDocumentTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
export const maxUploadBytes = 10 * 1024 * 1024;
export const maxGeneratedPdfBytes = 5 * 1024 * 1024;

export function validateUploadFile(input: { contentType: string; fileSize: number }) {
  if (!acceptedDocumentTypes.has(input.contentType)) {
    return { valid: false, message: "Unsupported file type." };
  }

  if (!Number.isFinite(input.fileSize) || input.fileSize <= 0) {
    return { valid: false, message: "File is empty." };
  }

  if (input.fileSize > maxUploadBytes) {
    return { valid: false, message: "Files must be 10 MB or smaller." };
  }

  return { valid: true, message: "" };
}

