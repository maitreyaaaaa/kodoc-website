import { describe, expect, it } from "vitest";
import { validateUploadFile } from "../../src/lib/documentValidation";

describe("document validation", () => {
  it("accepts PDF and image uploads within 10 MB", () => {
    expect(validateUploadFile({ contentType: "application/pdf", fileSize: 1024 })).toEqual({
      valid: true,
      message: "",
    });
    expect(validateUploadFile({ contentType: "image/webp", fileSize: 10 * 1024 * 1024 })).toEqual({
      valid: true,
      message: "",
    });
  });

  it("rejects unsupported types and large files", () => {
    expect(validateUploadFile({ contentType: "text/plain", fileSize: 1024 }).valid).toBe(false);
    expect(validateUploadFile({ contentType: "application/pdf", fileSize: 11 * 1024 * 1024 }).valid).toBe(false);
  });
});

