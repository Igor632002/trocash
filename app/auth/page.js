"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogoMark, Wordmark } from "@/components/LogoMark";
import { supabase } from "@/lib/supabase";
import { useLocations } from "@/lib/hooks/useLocations";
import { writeAuthSessionCookie } from "@/lib/auth/cookie-client";
import styles from "./auth.module.css";

const LANGUAGES = ["pt", "en", "uk"];
const HOME_PATHS = { pt: "/", en: "/en", uk: "/uk" };

const AUTH_COPY = {
  pt: {
    home: "Página inicial",
    createAccount: "Criar conta",
    signIn: "Entrar",
    signUpDescription: "Junte-se à comunidade de trocas do Algarve.",
    signInDescription: "Entre para acompanhar as suas trocas e desejos.",
    email: "Email",
    password: "Palavra-passe",
    name: "Nome",
    namePlaceholder: "O seu nome",
    area: "Área",
    processing: "A processar...",
    created: "Conta criada! Verifique o seu email para confirmar o registo.",
    nameRequired: "Por favor, introduza o seu nome.",
    errorPrefix: "Ocorreu um erro",
    invalidCredentials: "Email ou palavra-passe incorretos.",
    emailNotConfirmed: "Confirme o seu email antes de iniciar sessão.",
    emailAlreadyRegistered: "Este email já está registado.",
    weakPassword: "A palavra-passe não é suficientemente segura.",
    tooManyRequests: "Demasiadas tentativas. Tente novamente mais tarde.",
    toggleToSignIn: "Já tem conta? Entrar",
    toggleToSignUp: "Criar nova conta",
  },
  en: {
    home: "Home",
    createAccount: "Create account",
    signIn: "Sign in",
    signUpDescription: "Join the Algarve swapping community.",
    signInDescription: "Sign in to keep track of your swaps and wishes.",
    email: "Email",
    password: "Password",
    name: "Name",
    namePlaceholder: "Your name",
    area: "Area",
    processing: "Processing...",
    created: "Account created! Check your email to confirm your registration.",
    nameRequired: "Please enter your name.",
    errorPrefix: "An error occurred",
    invalidCredentials: "Incorrect email or password.",
    emailNotConfirmed: "Confirm your email before signing in.",
    emailAlreadyRegistered: "This email is already registered.",
    weakPassword: "The password is not strong enough.",
    tooManyRequests: "Too many attempts. Please try again later.",
    toggleToSignIn: "Already have an account? Sign in",
    toggleToSignUp: "Create a new account",
  },
  uk: {
    home: "На головну",
    createAccount: "Створити обліковий запис",
    signIn: "Увійти",
    signUpDescription: "Долучайтеся до спільноти обміну в Алгарве.",
    signInDescription: "Увійдіть, щоб стежити за своїми обмінами та бажаннями.",
    email: "Електронна пошта",
    password: "Пароль",
    name: "Ім’я",
    namePlaceholder: "Ваше ім’я",
    area: "Місцевість",
    processing: "Обробка...",
    created: "Обліковий запис створено! Перевірте пошту, щоб підтвердити реєстрацію.",
    nameRequired: "Будь ласка, введіть ім’я.",
    errorPrefix: "Сталася помилка",
    invalidCredentials: "Неправильна електронна пошта або пароль.",
    emailNotConfirmed: "Підтвердьте електронну пошту перед входом.",
    emailAlreadyRegistered: "Цю електронну пошту вже зареєстровано.",
    weakPassword: "Пароль недостатньо надійний.",
    tooManyRequests: "Забагато спроб. Спробуйте ще раз пізніше.",
    toggleToSignIn: "Вже маєте обліковий запис? Увійти",
    toggleToSignUp: "Створити обліковий запис",
  },
};

function isLanguage(value) {
  return LANGUAGES.includes(value);
}

function getAuthErrorMessage(error, copy) {
  const messagesByCode = {
    invalid_credentials: copy.invalidCredentials,
    email_not_confirmed: copy.emailNotConfirmed,
    user_already_exists: copy.emailAlreadyRegistered,
    email_exists: copy.emailAlreadyRegistered,
    weak_password: copy.weakPassword,
    over_request_rate_limit: copy.tooManyRequests,
    too_many_requests: copy.tooManyRequests,
  };
  if (messagesByCode[error?.code]) return messagesByCode[error.code];

  const details = error?.message || String(error);
  return `${copy.errorPrefix}: ${details}`;
}

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLanguage = searchParams.get("lang");
  const [language, setLanguage] = useState(
    isLanguage(requestedLanguage) ? requestedLanguage : "pt"
  );
  const copy = AUTH_COPY[language];
  const homePath = HOME_PATHS[language];
  const manualAuth = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [area, setArea] = useState("Faro");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { locationsList } = useLocations();

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    const nextLanguage = isLanguage(requestedLanguage)
      ? requestedLanguage
      : isLanguage(storedLanguage)
        ? storedLanguage
        : "pt";

    setLanguage(nextLanguage);
    window.localStorage.setItem("trocash-language", nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, [requestedLanguage]);

  // The profile can only be inserted with an authenticated session (RLS), which exists
  // only after the email is confirmed. Signup details travel in user_metadata until then.
  async function ensureProfile(user) {
    if (!user) return;
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();
    if (existing) return;

    const meta = user.user_metadata || {};
    const userEmail = user.email || "";
    const { error: profileErr } = await supabase.from("profiles").insert([
      {
        id: user.id,
        email: userEmail,
        display_name: meta.display_name || userEmail.split("@")[0],
        area: meta.area || "Faro",
      },
    ]);
    if (profileErr) throw profileErr;
  }

  // Handles the redirect from the confirmation email (session arrives in the URL)
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" || !session || manualAuth.current) return;
      setTimeout(async () => {
        try {
          await ensureProfile(session.user);
          writeAuthSessionCookie(session);
          router.push(homePath);
        } catch (err) {
          setError(getAuthErrorMessage(err, copy));
        }
      }, 0);
    });
    return () => listener?.subscription?.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copy, homePath, router]);

  async function handleAuth(e) {
    e.preventDefault();
    setError("");
    const trimmedDisplayName = displayName.trim();
    if (isSignup && !trimmedDisplayName) {
      setError(copy.nameRequired);
      return;
    }

    setLoading(true);
    manualAuth.current = true;

    try {
      if (isSignup) {
        // Sign up
        const { data: authData, error: signupErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth?lang=${language}`,
            data: { display_name: trimmedDisplayName, area },
          },
        });
        if (signupErr) throw signupErr;

        // Session exists only when email confirmation is disabled
        if (authData.session) {
          await ensureProfile(authData.user);
        }

        setError(copy.created);
        setEmail("");
        setPassword("");
        setDisplayName("");
      } else {
        // Sign in
        const { error: signinErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signinErr) throw signinErr;
        const { data: sessionData } = await supabase.auth.getSession();
        await ensureProfile(sessionData?.session?.user);
        writeAuthSessionCookie(sessionData?.session || null);
        // Redirect to home page after successful login
        router.push(homePath);
      }
    } catch (err) {
      setError(getAuthErrorMessage(err, copy));
    } finally {
      manualAuth.current = false;
      setLoading(false);
    }
  }

  const isSuccess = error === copy.created;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href={homePath} className={styles.brand} aria-label="troCASH">
          <LogoMark size={54} />
          <Wordmark compact />
        </Link>
        <Link href={homePath} className={styles.homeLink}>{copy.home}</Link>

      </header>

      <section className={styles.content}>
        <div className={styles.card}>
          <p className={styles.eyebrow}>ALGARVE · TROCASH</p>
          <h1 className={styles.title}>{isSignup ? copy.createAccount : copy.signIn}</h1>
          <p className={styles.description}>
            {isSignup ? copy.signUpDescription : copy.signInDescription}
          </p>

          <form onSubmit={handleAuth} className={styles.form}>
            <label className={styles.field}>
              <span>{copy.email}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className={styles.field}>
              <span>{copy.password}</span>
              <input
                type="password"
                name="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder={copy.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {isSignup && (
              <>
                <label className={styles.field}>
                  <span>{copy.name}</span>
                  <input
                    type="text"
                    name="displayName"
                    autoComplete="name"
                    placeholder={copy.namePlaceholder}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>{copy.area}</span>
                  <select value={area} onChange={(e) => setArea(e.target.value)}>
                    {locationsList.map((l) => (
                      <option key={l.id} value={l.name}>{l.name}</option>
                    ))}
                  </select>
                </label>
              </>
            )}

            {error && (
              <div className={`${styles.notice} ${isSuccess ? styles.success : styles.error}`} role={isSuccess ? "status" : "alert"}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className={styles.primaryButton}>
              {loading ? copy.processing : isSignup ? copy.createAccount : copy.signIn}
            </button>

            <button type="button" onClick={() => setIsSignup(!isSignup)} className={styles.secondaryButton}>
              {isSignup ? copy.toggleToSignIn : copy.toggleToSignUp}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<main className={styles.page} aria-busy="true" />}>
      <AuthPageContent />
    </Suspense>
  );
}
