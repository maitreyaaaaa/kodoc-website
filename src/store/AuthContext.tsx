import type { AuthError, Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export type AccountRole = "super_admin" | "admin" | "receptionist" | "doctor";
export type ProfileStatus = "idle" | "loading" | "missing" | "pending" | "active" | "inactive" | "error";

export interface AccountClinic {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface AccountProfile {
  id: string;
  clinic_id: string | null;
  roles: AccountRole[];
  full_name: string;
  username: string | null;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  account_status: "pending" | "active" | "inactive";
  is_active: boolean;
  last_login_at: string | null;
  clinic: AccountClinic | null;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: AccountProfile | null;
  profileStatus: ProfileStatus;
  profileError: string;
  loading: boolean;
  configured: boolean;
  refreshProfile: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<AuthError | null>;
  signUpWithEmail: (email: string, password: string) => Promise<AuthError | null>;
  signInWithGoogle: () => Promise<AuthError | null>;
  signOut: () => Promise<AuthError | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>("idle");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function refreshProfile() {
    if (!supabase || !session?.user) {
      setProfile(null);
      setProfileStatus("idle");
      setProfileError("");
      return;
    }

    setProfileStatus("loading");
    setProfileError("");

    const { data, error } = await supabase
      .from("users")
      .select(
        "id, clinic_id, roles, full_name, username, email, phone, avatar_url, account_status, is_active, last_login_at, clinic:clinics(id, name, slug, is_active)",
      )
      .eq("id", session.user.id)
      .single();

    if (error) {
      setProfile(null);
      setProfileStatus(error.code === "PGRST116" ? "missing" : "error");
      setProfileError(error.message);
      return;
    }

    const clinicValue = Array.isArray(data.clinic) ? data.clinic[0] : data.clinic;
    const nextProfile: AccountProfile = {
      id: data.id,
      clinic_id: data.clinic_id,
      roles: Array.isArray(data.roles) ? (data.roles as AccountRole[]) : [],
      full_name: data.full_name,
      username: data.username,
      email: data.email,
      phone: data.phone,
      avatar_url: data.avatar_url,
      account_status: data.account_status,
      is_active: data.is_active,
      last_login_at: data.last_login_at,
      clinic: clinicValue ?? null,
    };

    setProfile(nextProfile);

    if (nextProfile.account_status === "pending") {
      setProfileStatus("pending");
      return;
    }

    if (nextProfile.account_status === "inactive" || !nextProfile.is_active || nextProfile.clinic?.is_active === false) {
      setProfileStatus("inactive");
      return;
    }

    if (nextProfile.account_status === "active" && (nextProfile.clinic || nextProfile.roles.includes("super_admin"))) {
      setProfileStatus("active");
      return;
    }

    setProfileStatus("missing");
  }

  useEffect(() => {
    void refreshProfile();
  }, [session?.user.id]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      profile,
      profileStatus,
      profileError,
      loading,
      configured: isSupabaseConfigured,
      refreshProfile,
      async signInWithEmail(email, password) {
        if (!supabase) return null;
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return error;
      },
      async signUpWithEmail(email, password) {
        if (!supabase) return null;
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/greenleaf-family-clinic/today`,
          },
        });
        return error;
      },
      async signInWithGoogle() {
        if (!supabase) return null;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/greenleaf-family-clinic/today`,
          },
        });
        return error;
      },
      async signOut() {
        if (!supabase) return null;
        const { error } = await supabase.auth.signOut();
        setProfile(null);
        setProfileStatus("idle");
        return error;
      },
    }),
    [loading, profile, profileError, profileStatus, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
