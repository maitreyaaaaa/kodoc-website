import { z } from "zod";

const crmEnvSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).optional().or(z.literal("")),
});

export const crmEnv = crmEnvSchema.parse({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
});

export const isDemoMode = !crmEnv.VITE_SUPABASE_URL || !crmEnv.VITE_SUPABASE_ANON_KEY;

