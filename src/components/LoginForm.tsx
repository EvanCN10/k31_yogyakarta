"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  HardHat,
  LayoutDashboard,
  Lock,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { StatusBadge } from "./StatusBadge";

type TargetPortal = "petugas" | "admin";

export function LoginForm() {
  const router = useRouter();
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [portal, setPortal] = useState<TargetPortal>("petugas");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState<{ username: boolean; password: boolean }>({
    username: false,
    password: false,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const usernameInvalid = touched.username && username.trim().length < 4;
  const passwordInvalid = touched.password && password.length < 6;

  const fillDemoCredentials = (target: TargetPortal) => {
    setPortal(target);
    setUsername(target === "petugas" ? "ptg-jombor-01" : "adm-dishub-kota");
    setPassword("jogjatransit-poc");
    setTouched({ username: true, password: true });
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched({ username: true, password: true });

    if (username.trim().length < 4) {
      setFormError("Masukkan NIP atau username petugas minimal 4 karakter.");
      usernameRef.current?.focus();
      return;
    }
    if (password.length < 6) {
      setFormError("Kata sandi wajib diisi minimal 6 karakter.");
      passwordRef.current?.focus();
      return;
    }

    setFormError(null);
    setSubmitting(true);

    // Simulasi UI-only redirect sesuai portal terpilih
    const destination = portal === "petugas" ? "/petugas" : "/admin";
    router.push(destination);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-bg-base">
      {/* Top minimal bar */}
      <header className="flex h-14 items-center justify-between border-b border-border-muted bg-surface px-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-brand-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Peta Publik</span>
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge variant="simulasi" />
        </div>
      </header>

      {/* Centered Auth Card (GoRute layout -> Green Smart City) */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-center justify-center p-4 sm:p-8 focus:outline-none"
      >
        <div className="w-full max-w-md rounded-2xl border border-border-muted bg-surface p-6 shadow-sm sm:p-8">
          {/* Logo Mark */}
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-bg text-brand-accent ring-1 ring-brand-primary">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 17V7C4 5.34315 5.34315 4 7 4H14C16.7614 4 19 6.23858 19 9C19 11.7614 16.7614 14 14 14H8.5V19"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19" cy="18" r="2.2" fill="#FFFFFF" />
              </svg>
            </span>
            <div>
              <p className="font-display text-sm font-bold text-text-primary">
                Jogja Transit
              </p>
              <p className="text-xs text-text-secondary">
                Portal Operasional Terbatas (RBAC)
              </p>
            </div>
          </div>

          {/* GoRute-inspired bold display heading */}
          <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-4xl">
            Masuk ke
            <br />
            <span className="text-brand-primary">Jogja Transit</span>
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
            Gunakan akun terdaftar Dinas Perhubungan Kota Yogyakarta atau operator lapangan. Tidak tersedia pendaftaran mandiri.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Radio Selector Peran (2-5 opsi pakai radio sesuai guidance `forms`) */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Tujuan Konsol
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-colors",
                    portal === "petugas"
                      ? "border-brand-primary bg-surface-raised text-brand-primary"
                      : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised/60"
                  )}
                >
                  <input
                    type="radio"
                    name="portal"
                    value="petugas"
                    checked={portal === "petugas"}
                    onChange={() => setPortal("petugas")}
                    className="accent-brand-primary"
                  />
                  <HardHat className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Petugas PWA</span>
                </label>

                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-colors",
                    portal === "admin"
                      ? "border-brand-primary bg-surface-raised text-brand-primary"
                      : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised/60"
                  )}
                >
                  <input
                    type="radio"
                    name="portal"
                    value="admin"
                    checked={portal === "admin"}
                    onChange={() => setPortal("admin")}
                    className="accent-brand-primary"
                  />
                  <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Admin Dishub</span>
                </label>
              </div>
            </fieldset>

            {/* Input Username / NIP */}
            <div className="space-y-1">
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-text-primary"
              >
                NIP / Username Akun <span aria-hidden="true">*</span>
              </label>
              <span id="username-hint" className="block text-xs text-text-secondary">
                Contoh: ptg-jombor-01 atau adm-dishub-kota
              </span>
              <input
                ref={usernameRef}
                id="login-username"
                name="username"
                type="text"
                required
                minLength={4}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (formError) setFormError(null);
                }}
                onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                aria-invalid={usernameInvalid ? "true" : "false"}
                aria-describedby={
                  usernameInvalid ? "username-hint username-err" : "username-hint"
                }
                placeholder="Masukkan username petugas atau operator"
                className={cn(
                  "field-input h-11 w-full rounded-xl border bg-surface-inset px-3.5 text-sm text-text-primary placeholder:text-text-disabled focus:bg-surface",
                  usernameInvalid ? "user-invalid-fallback border-status-red" : "border-border-muted"
                )}
              />
              {usernameInvalid && (
                <p id="username-err" className="flex items-center gap-1 text-xs text-status-red">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Username minimal 4 karakter tanpa spasi.
                </p>
              )}
            </div>

            {/* Input Password + Toggle Visibility */}
            <div className="space-y-1">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-text-primary"
              >
                Kata Sandi <span aria-hidden="true">*</span>
              </label>
              <span id="password-hint" className="block text-xs text-text-secondary">
                Minimal 6 karakter.
              </span>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  aria-invalid={passwordInvalid ? "true" : "false"}
                  aria-describedby={
                    passwordInvalid ? "password-hint password-err" : "password-hint"
                  }
                  placeholder="••••••••"
                  className={cn(
                    "field-input h-11 w-full rounded-xl border bg-surface-inset pr-11 pl-3.5 text-sm text-text-primary placeholder:text-text-disabled focus:bg-surface",
                    passwordInvalid ? "user-invalid-fallback border-status-red" : "border-border-muted"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordInvalid && (
                <p id="password-err" className="flex items-center gap-1 text-xs text-status-red">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Kata sandi minimal 6 karakter.
                </p>
              )}
            </div>

            {/* Inline error di bawah form sesuai DESIGN.md §7.5 */}
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-alert-danger-bg px-3.5 py-2.5 text-xs font-medium text-status-red"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Mengalihkan..." : "Masuk ke Konsol"}</span>
            </button>
          </form>

          {/* Demo UI Quick-fill Helper */}
          <div className="mt-6 border-t border-border-muted pt-4 space-y-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
              <Lock className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              Pintasan Pengisian UI-Only (Simulasi PoC)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials("petugas")}
                className="rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs font-semibold text-brand-primary hover:bg-brand-light"
              >
                Isi Demo Petugas
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials("admin")}
                className="rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs font-semibold text-brand-primary hover:bg-brand-light"
              >
                Isi Demo Admin Dishub
              </button>
            </div>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-text-secondary">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>Sesi hanya menyimpan otorisasi peran tanpa data komuter (Zero PII).</span>
          </p>
        </div>
      </main>
    </div>
  );
}
