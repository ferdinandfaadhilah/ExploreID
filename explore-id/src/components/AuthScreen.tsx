import { useState, type CSSProperties, type FormEvent } from "react";
import { destinations } from "../data/destinations";
import { useLanguage } from "../hooks/useLanguage";
import { supabase } from "../lib/supabaseClient";

const COPY = {
  English: {
    signInTitle: "Sign In",
    signInSub: "Sign in with your email & password",
    signUpTitle: "Create Account",
    signUpSub: "Register with your email",
    name: "Full name",
    email: "Email",
    password: "Password",
    forgot: "Forgot password?",
    signIn: "Sign In",
    signUp: "Sign Up",
    wait: "Please wait…",
    helloTitle: "Hello, Explorer!",
    helloText: "Sign up now and start saving the destinations you love.",
    backTitle: "Welcome back!",
    backText: "Sign in to continue your journey across Indonesia.",
    haveAccount: "Already have an account? Sign in",
    noAccount: "New here? Create an account",
    fillAll: "Please fill in all fields.",
    needEmail: "Enter your email first, then tap “Forgot password?”.",
    resetSent: "A password reset link has been sent to your email.",
    checkEmail: "Account created! Check your email to confirm it, then sign in.",
    invalid: "Incorrect email or password.",
    exists: "This email is already registered. Try signing in.",
    shortPass: "Password must be at least 6 characters.",
    notConfirmed: "Please confirm your email first. Check your inbox.",
    socialAria: (name: string) => `Continue with ${name}`,
    socialError: (name: string) =>
      `${name} sign-in isn't available right now. Please use your email instead.`,
  },
  Indonesia: {
    signInTitle: "Masuk",
    signInSub: "Masuk dengan email & password kamu",
    signUpTitle: "Buat Akun",
    signUpSub: "Daftar dengan email kamu",
    name: "Nama lengkap",
    email: "Email",
    password: "Password",
    forgot: "Lupa password?",
    signIn: "Masuk",
    signUp: "Daftar",
    wait: "Mohon tunggu…",
    helloTitle: "Halo, Penjelajah!",
    helloText: "Daftar sekarang dan mulai simpan destinasi yang kamu suka.",
    backTitle: "Selamat datang kembali!",
    backText: "Masuk untuk melanjutkan perjalananmu menjelajahi Indonesia.",
    haveAccount: "Sudah punya akun? Masuk",
    noAccount: "Belum punya akun? Daftar",
    fillAll: "Lengkapi semua kolom dulu.",
    needEmail: "Isi email dulu, lalu ketuk “Lupa password?”.",
    resetSent: "Link reset password sudah dikirim ke email kamu.",
    checkEmail: "Akun dibuat! Cek email kamu untuk konfirmasi, lalu masuk.",
    invalid: "Email atau password salah.",
    exists: "Email ini sudah terdaftar. Coba masuk.",
    shortPass: "Password minimal 6 karakter.",
    notConfirmed: "Konfirmasi email kamu dulu. Cek kotak masuk.",
    socialAria: (name: string) => `Lanjut dengan ${name}`,
    socialError: (name: string) =>
      `Masuk dengan ${name} belum tersedia saat ini. Gunakan email kamu dulu.`,
  },
};

type Copy = (typeof COPY)["English"];

// Provider login sosial. Harus diaktifkan di Supabase (Authentication > Providers).
const PROVIDERS = [
  { id: "google", name: "Google" },
  { id: "facebook", name: "Facebook" },
  { id: "github", name: "GitHub" },
  { id: "linkedin_oidc", name: "LinkedIn" },
] as const;

function SocialIcon({ id }: { id: (typeof PROVIDERS)[number]["id"] }) {
  if (id === "google") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    );
  }

  if (id === "facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.52c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z" />
      </svg>
    );
  }

  if (id === "github") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function translateError(message: string, copy: Copy) {
  const text = message.toLowerCase();

  if (text.includes("invalid login")) return copy.invalid;
  if (text.includes("already registered") || text.includes("already been registered")) return copy.exists;
  if (text.includes("password") && text.includes("at least")) return copy.shortPass;
  if (text.includes("not confirmed")) return copy.notConfirmed;

  return message;
}

type AuthScreenProps = {
  mode: "login" | "register";
  onNavigate: (page: "home" | "login" | "register") => void;
};

// Halaman masuk / daftar: kartu dengan panel berwarna yang bergeser di antara dua formulir.
// Setiap sisi panel punya foto destinasi yang transparan di atas warna panelnya.
export default function AuthScreen({ mode, onNavigate }: AuthScreenProps) {
  const { language } = useLanguage();
  const copy = COPY[language];
  const isSignUp = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Dua foto berbeda untuk sisi "masuk" dan sisi "daftar", diambil dari data destinasi.
  const signInImage = (destinations.find((item) => item.category === "Beach") ?? destinations[0])?.image;
  const signUpImage =
    (destinations.find((item) => item.category === "Culture") ?? destinations[1] ?? destinations[0])?.image;

  function switchTo(target: "login" | "register") {
    setError(null);
    setNotice(null);
    onNavigate(target);
  }

  async function handleSignIn(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !password) {
      setError(copy.fillAll);
      return;
    }

    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(translateError(signInError.message, copy));
      return;
    }

    onNavigate("home");
  }

  async function handleSignUp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!name.trim() || !email.trim() || !password) {
      setError(copy.fillAll);
      return;
    }

    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name.trim() } },
    });

    setLoading(false);

    if (signUpError) {
      setError(translateError(signUpError.message, copy));
      return;
    }

    // Jika konfirmasi email aktif, sesi baru ada setelah email dikonfirmasi.
    if (data.session) {
      onNavigate("home");
    } else {
      setNotice(copy.checkEmail);
      onNavigate("login");
    }
  }

  // supabase-js mengalihkan browser ke halaman provider, lalu kembali ke web ini
  // dengan sesi yang sudah aktif.
  async function handleSocial(provider: (typeof PROVIDERS)[number]) {
    setError(null);
    setNotice(null);

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      // Dipersempit ke tipe literal agar aman di berbagai versi supabase-js.
      provider: provider.id as "google",
      options: { redirectTo: window.location.origin },
    });

    if (oauthError) setError(copy.socialError(provider.name));
  }

  async function handleForgot() {
    setError(null);
    setNotice(null);

    if (!email.trim()) {
      setError(copy.needEmail);
      return;
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });

    if (resetError) {
      setError(translateError(resetError.message, copy));
      return;
    }

    setNotice(copy.resetSent);
  }

  const social = (
    <div className="auth-social">
      {PROVIDERS.map((provider) => (
        <button
          key={provider.id}
          type="button"
          aria-label={copy.socialAria(provider.name)}
          title={provider.name}
          onClick={() => handleSocial(provider)}
        >
          <SocialIcon id={provider.id} />
        </button>
      ))}
    </div>
  );

  const feedback = (
    <>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-notice" role="status">{notice}</p>}
    </>
  );

  return (
    <section className="auth-screen">
      <div className={`auth-card ${isSignUp ? "is-signup" : ""}`}>
        {/* Formulir daftar */}
        <div className="auth-form-container auth-signup-container">
          <form onSubmit={handleSignUp} noValidate>
            <h1>{copy.signUpTitle}</h1>
            {social}
            <p className="auth-sub">{copy.signUpSub}</p>

            <input
              type="text"
              placeholder={copy.name}
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <input
              type="email"
              placeholder={copy.email}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <input
              type="password"
              placeholder={copy.password}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            {isSignUp && feedback}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? copy.wait : copy.signUp}
            </button>

            <button type="button" className="auth-switch-mobile" onClick={() => switchTo("login")}>
              {copy.haveAccount}
            </button>
          </form>
        </div>

        {/* Formulir masuk */}
        <div className="auth-form-container auth-signin-container">
          <form onSubmit={handleSignIn} noValidate>
            <h1>{copy.signInTitle}</h1>
            {social}
            <p className="auth-sub">{copy.signInSub}</p>

            <input
              type="email"
              placeholder={copy.email}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <input
              type="password"
              placeholder={copy.password}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button type="button" className="auth-forgot" onClick={handleForgot}>
              {copy.forgot}
            </button>

            {!isSignUp && feedback}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? copy.wait : copy.signIn}
            </button>

            <button type="button" className="auth-switch-mobile" onClick={() => switchTo("register")}>
              {copy.noAccount}
            </button>
          </form>
        </div>

        {/* Panel berwarna yang bergeser, dengan foto transparan di tiap sisi */}
        <div className="auth-overlay-container" aria-hidden={false}>
          <div className="auth-overlay">
            <div
              className="auth-overlay-panel auth-overlay-left"
              style={{ "--panel-img": `url("${signUpImage}")` } as CSSProperties}
            >
              <h2>{copy.backTitle}</h2>
              <p>{copy.backText}</p>
              <button type="button" className="auth-ghost" onClick={() => switchTo("login")}>
                {copy.signIn}
              </button>
            </div>

            <div
              className="auth-overlay-panel auth-overlay-right"
              style={{ "--panel-img": `url("${signInImage}")` } as CSSProperties}
            >
              <h2>{copy.helloTitle}</h2>
              <p>{copy.helloText}</p>
              <button type="button" className="auth-ghost" onClick={() => switchTo("register")}>
                {copy.signUp}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
