import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("platform foundation artifacts", () => {
  it("includes persistence tables and storage buckets in the platform migration", () => {
    const sql = readFileSync("supabase/migrations/202606030002_platform_persistence_documents.sql", "utf8");

    expect(sql).toContain("create table if not exists public.appointments");
    expect(sql).toContain("create table if not exists public.patient_documents");
    expect(sql).toContain("insert into storage.buckets");
    expect(sql).toContain("public.clinic_staff_can_access");
  });

  it("keeps the public booking function unauthenticated and admin functions authenticated", () => {
    const config = readFileSync("supabase/config.toml", "utf8");

    expect(config).toContain("[functions.public-booking]");
    expect(config).toContain("verify_jwt = false");
    expect(config).toContain("[functions.admin-users]");
    expect(config).toContain("verify_jwt = true");
  });
});

