export interface PublicClinic {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  logo_url: string | null;
  settings: Record<string, unknown>;
}

export interface PublicDoctor {
  id: string;
  full_name: string;
  specialization: string | null;
  qualification: string | null;
  bio: string | null;
  avatar_url: string | null;
  consultation_fee: number;
  slot_duration: number;
}

export interface PublicService {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
}

export interface ClinicPayload {
  clinic: PublicClinic;
  doctors: PublicDoctor[];
  services: PublicService[];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const clinicId = process.env.NEXT_PUBLIC_CLINIC_ID;

export function hasBookingConfig() {
  return Boolean(supabaseUrl && clinicId);
}

export async function getClinicPayload(): Promise<ClinicPayload | null> {
  if (!supabaseUrl || !clinicId) return null;
  const response = await fetch(`${supabaseUrl}/functions/v1/public-booking/clinic/${clinicId}`, {
    next: { revalidate: 60 },
  });
  if (!response.ok) return null;
  const body = await response.json();
  return body.data as ClinicPayload;
}

export function publicBookingBaseUrl() {
  return supabaseUrl ? `${supabaseUrl}/functions/v1/public-booking` : "";
}

