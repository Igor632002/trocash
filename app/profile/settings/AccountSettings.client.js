"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import styles from "./settings.module.css";

const SETTINGS_COPY = {
  pt: {
    title: "Configurações da conta",
    subtitle: "Atualize o seu nome e a palavra-passe da conta.",
    back: "Voltar ao painel",
    profile: "Perfil",
    name: "Nome",
    saveName: "Guardar nome",
    nameRequired: "Indique o seu nome.",
    nameLoadError: "Não foi possível carregar os dados do perfil.",
    nameSaveError: "Não foi possível guardar o nome. Tente novamente.",
    nameSaved: "Nome atualizado.",
    security: "Segurança",
    password: "Nova palavra-passe",
    confirmPassword: "Confirmar palavra-passe",
    savePassword: "Alterar palavra-passe",
    passwordTooShort: "A palavra-passe deve ter pelo menos 8 caracteres.",
    passwordMismatch: "As palavras-passe não coincidem.",
    passwordSaveError: "Não foi possível alterar a palavra-passe. Tente novamente.",
    passwordSaved: "Palavra-passe atualizada.",
    loading: "A carregar as configurações...",
  },
  en: {
    title: "Account settings",
    subtitle: "Update your name and account password.",
    back: "Back to dashboard",
    profile: "Profile",
    name: "Name",
    saveName: "Save name",
    nameRequired: "Enter your name.",
    nameLoadError: "Could not load your profile details.",
    nameSaveError: "Could not save your name. Please try again.",
    nameSaved: "Name updated.",
    security: "Security",
    password: "New password",
    confirmPassword: "Confirm password",
    savePassword: "Change password",
    passwordTooShort: "Password must be at least 8 characters long.",
    passwordMismatch: "Passwords do not match.",
    passwordSaveError: "Could not change your password. Please try again.",
    passwordSaved: "Password updated.",
    loading: "Loading settings...",
  },
  uk: {
    title: "Налаштування облікового запису",
    subtitle: "Змініть своє ім’я та пароль облікового запису.",
    back: "Назад до кабінету",
    profile: "Профіль",
    name: "Ім’я",
    saveName: "Зберегти ім’я",
    nameRequired: "Вкажіть ім’я.",
    nameLoadError: "Не вдалося завантажити дані профілю.",
    nameSaveError: "Не вдалося зберегти ім’я. Спробуйте ще раз.",
    nameSaved: "Ім’я оновлено.",
    security: "Безпека",
    password: "Новий пароль",
    confirmPassword: "Підтвердіть пароль",
    savePassword: "Змінити пароль",
    passwordTooShort: "Пароль має містити щонайменше 8 символів.",
    passwordMismatch: "Паролі не збігаються.",
    passwordSaveError: "Не вдалося змінити пароль. Спробуйте ще раз.",
    passwordSaved: "Пароль оновлено.",
    loading: "Завантаження налаштувань...",
  },
};

function isLanguage(value) {
  return Object.hasOwn(SETTINGS_COPY, value);
}

export default function AccountSettings({ sessionUser }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const activeUser = user || sessionUser || null;
  const [language, setLanguage] = useState("pt");
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameMessage, setNameMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const copy = SETTINGS_COPY[language];

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    const selectedLanguage = isLanguage(storedLanguage) ? storedLanguage : "pt";
    setLanguage(selectedLanguage);
    document.documentElement.lang = selectedLanguage;
  }, []);

  useEffect(() => {
    if (!authLoading && !activeUser) router.replace("/auth");
  }, [activeUser, authLoading, router]);

  useEffect(() => {
    if (!activeUser?.id) return;
    let active = true;

    async function loadProfile() {
      setLoadingProfile(true);
      setNameError("");

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("id", activeUser.id)
          .maybeSingle();

        if (error) throw error;

        const initialName =
          data?.display_name?.trim() ||
          activeUser.user_metadata?.display_name?.trim() ||
          activeUser.email?.split("@")[0] ||
          "";

        if (active) {
          setName(initialName);
          setSavedName(initialName);
        }
      } catch (error) {
        console.error("Failed to load account settings profile", error);
        if (active) setNameError("nameLoadError");
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [activeUser?.id]);

  async function saveName(event) {
    event.preventDefault();
    const nextName = name.trim();
    setNameError("");
    setNameMessage("");

    if (!nextName) {
      setNameError("nameRequired");
      return;
    }

    setSavingName(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ display_name: nextName })
        .eq("id", activeUser.id)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("Profile row was not updated");

      setName(nextName);
      setSavedName(nextName);
      setNameMessage(copy.nameSaved);
    } catch (error) {
      console.error("Failed to update account display name", error);
      setNameError("nameSaveError");
    } finally {
      setSavingName(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (password.length < 8) {
      setPasswordError("passwordTooShort");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("passwordMismatch");
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setPassword("");
      setConfirmPassword("");
      setPasswordMessage(copy.passwordSaved);
    } catch (error) {
      console.error("Failed to update account password", error);
      setPasswordError("passwordSaveError");
    } finally {
      setSavingPassword(false);
    }
  }

  if (authLoading || !activeUser || loadingProfile) {
    return <main className={styles.loading}>{copy.loading}</main>;
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Link href="/dashboard" className={styles.backLink}>← {copy.back}</Link>
        <header className={styles.header}>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </header>

        {nameError === "nameLoadError" && (
          <p className={styles.error} role="alert">{copy[nameError]}</p>
        )}

        <section className={styles.panel} aria-labelledby="profile-settings-heading">
          <h2 id="profile-settings-heading">{copy.profile}</h2>
          <form onSubmit={saveName}>
            <label htmlFor="display-name">{copy.name}</label>
            <input
              id="display-name"
              name="displayName"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameMessage("");
                if (nameError !== "nameLoadError") setNameError("");
              }}
              required
            />
            {nameError && nameError !== "nameLoadError" && (
              <p className={styles.error} role="alert">{copy[nameError]}</p>
            )}
            {nameMessage && <p className={styles.success} role="status">{nameMessage}</p>}
            <button type="submit" disabled={savingName || !name.trim() || name.trim() === savedName}>
              {savingName ? "…" : copy.saveName}
            </button>
          </form>
        </section>

        <section className={styles.panel} aria-labelledby="security-settings-heading">
          <h2 id="security-settings-heading">{copy.security}</h2>
          <form onSubmit={savePassword}>
            <label htmlFor="new-password">{copy.password}</label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError("");
                setPasswordMessage("");
              }}
              required
            />
            <label htmlFor="confirm-password">{copy.confirmPassword}</label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setPasswordError("");
                setPasswordMessage("");
              }}
              required
            />
            {passwordError && <p className={styles.error} role="alert">{passwordError}</p>}
            {passwordMessage && <p className={styles.success} role="status">{passwordMessage}</p>}
            <button type="submit" disabled={savingPassword || !password || !confirmPassword}>
              {savingPassword ? "…" : copy.savePassword}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
