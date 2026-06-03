import { FormEvent, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../store/AuthContext";

type AuthMode = "sign-in" | "sign-up";

export function AuthPage() {
  const { configured, signInWithEmail, signInWithGoogle, signUpWithEmail } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!configured) {
      setError("Supabase is not configured yet. Add your project URL and anon key to .env.local.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    if (isSignUp && password.length < 8) {
      setError("Use at least 8 characters for the password.");
      return;
    }

    setSubmitting(true);
    const authError = isSignUp
      ? await signUpWithEmail(email.trim(), password)
      : await signInWithEmail(email.trim(), password);
    setSubmitting(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    if (isSignUp) {
      setMessage("Account created. If email confirmation is enabled in Supabase, check your inbox before signing in.");
      setMode("sign-in");
      setPassword("");
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setMessage("");

    if (!configured) {
      setError("Supabase is not configured yet. Add your project URL and anon key to .env.local.");
      return;
    }

    setSubmitting(true);
    const authError = await signInWithGoogle();
    setSubmitting(false);

    if (authError) setError(authError.message);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-clinic-canvas px-4 py-8 text-clinic-ink">
      <section className="grid w-full max-w-5xl gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col justify-between rounded-lg border border-clinic-line bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-clinic-teal text-sm font-bold text-white">
                K
              </div>
              <div>
                <p className="text-base font-semibold text-clinic-ink">Kodac</p>
                <p className="text-sm text-clinic-muted">Clinic operations dashboard</p>
              </div>
            </div>

            <div className="mt-12 space-y-4">
              <h1 className="max-w-sm text-2xl font-semibold text-clinic-ink text-balance">
                Sign in before opening clinic operations.
              </h1>
              <p className="max-w-md text-sm leading-6 text-clinic-muted text-pretty">
                Keep appointments, queue, patients, conversations, and settings behind a real Supabase session.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-lg border border-clinic-line bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-clinic-teal" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-clinic-ink">Auth-ready base</p>
                <p className="mt-1 text-sm leading-5 text-clinic-muted">
                  Add your Supabase URL, anon key, and Google provider settings when you are ready.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-panel sm:p-6">
          <div className="grid grid-cols-2 rounded-md border border-clinic-line bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("sign-in");
                setError("");
                setMessage("");
              }}
              className={`min-h-10 rounded-md px-3 text-sm font-semibold ${
                !isSignUp ? "bg-white text-clinic-ink shadow-sm" : "text-clinic-muted hover:text-clinic-ink"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("sign-up");
                setError("");
                setMessage("");
              }}
              className={`min-h-10 rounded-md px-3 text-sm font-semibold ${
                isSignUp ? "bg-white text-clinic-ink shadow-sm" : "text-clinic-muted hover:text-clinic-ink"
              }`}
            >
              Create account
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-xl font-semibold text-clinic-ink text-balance">
              {isSignUp ? "Create your Kodac account" : "Welcome back"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-clinic-muted text-pretty">
              {isSignUp
                ? "Use the same email your clinic will use for dashboard access."
                : "Use your email and password, or continue with Google."}
            </p>
          </div>

          {!configured ? (
            <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
              Supabase env values are missing. Fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
            </div>
          ) : null}

          {error ? (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
              {error}
            </div>
          ) : null}

          {message ? (
            <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800">
              {message}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting || !configured}
            className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-clinic-line bg-white px-4 text-sm font-semibold text-clinic-ink hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <span className="flex size-5 items-center justify-center rounded-full border border-clinic-line text-xs font-bold text-clinic-teal">
              G
            </span>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-clinic-line" />
            or
            <div className="h-px flex-1 bg-clinic-line" />
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-semibold text-clinic-ink">Email</span>
              <span className="mt-2 flex items-center gap-2 rounded-md border border-clinic-line bg-white px-3 py-2.5 focus-within:border-clinic-teal">
                <Mail className="size-4 text-slate-400" aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="you@clinic.com"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </span>
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-clinic-ink">Password</span>
              <span className="mt-2 flex items-center gap-2 rounded-md border border-clinic-line bg-white px-3 py-2.5 focus-within:border-clinic-teal">
                <LockKeyhole className="size-4 text-slate-400" aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="inline-flex size-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !configured}
              className="min-h-11 w-full rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white hover:bg-clinic-tealDark disabled:bg-slate-300 disabled:text-slate-500"
            >
              {submitting ? "Working..." : isSignUp ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-sm leading-6 text-clinic-muted text-pretty">
            {isSignUp
              ? "After signup, Supabase may require email confirmation depending on your project settings."
              : "New clinic user? Create an account for now. Later we can restrict this behind admin invites."}
          </p>
        </div>
      </section>
    </main>
  );
}

