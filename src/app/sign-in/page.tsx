"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { BrandLockup } from "@/components/brand-lockup";
import { ReelityMistBackground } from "@/components/reelity-mist-background";

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="-ml-60 min-h-screen bg-[#101113]" />}>
      <SignInForm />
    </Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackCandidate = searchParams.get("callbackURL") || "/";
  const callbackURL = callbackCandidate.startsWith("/") && !callbackCandidate.startsWith("//") ? callbackCandidate : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function post(path: string, body: Record<string, string>) {
    const response = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.message || data?.error || "Authentication failed.");
    return data;
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await post("sign-in/email", { email, password, callbackURL });
      router.push(callbackURL);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    try {
      const result = await post("sign-in/social", { provider: "google", callbackURL });
      if (typeof result?.url !== "string") throw new Error("Google sign-in is not configured.");
      window.location.assign(result.url);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to start Google sign-in.");
      setBusy(false);
    }
  }

  async function requestReset() {
    if (!email.trim()) {
      setMessage("Enter your email address first, then request a reset link.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await post("request-password-reset", { email, redirectTo: "/reset-password" });
      setMessage("If an account exists for that address, a reset email has been sent.");
    } catch {
      // Avoid account enumeration; always show the same result.
      setMessage("If an account exists for that address, a reset email has been sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="signin-surface -ml-60 relative flex min-h-screen bg-[#101113] text-zinc-100">
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-white/[0.08] bg-[#141517] px-12 py-10 lg:flex xl:px-16 xl:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime-300/30 to-transparent" />
        <BrandLockup size="signIn" className="relative items-start" priority />

        <div className="relative max-w-md pb-10">
          <div className="mb-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
            Private team workspace
          </div>
          <h2 className="max-w-sm text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.045em] text-white xl:text-5xl">
            Your outreach,<br />in focus.
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-zinc-400">
            Research, review, and send from one considered workspace.
          </p>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
          <span>Access by invitation</span>
          <span>Reelity · Outbound</span>
        </div>
      </aside>

      <section className="signin-right-panel flex min-w-0 flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <ReelityMistBackground />
        <div className="mb-8 lg:hidden">
          <BrandLockup size="signIn" priority />
        </div>

        <div className="signin-card w-full max-w-[430px] border border-white/[0.09] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-9">
          <div className="mb-7 border-b border-white/[0.08] pb-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-lime-300">Account access</p>
            <h1 className="mt-3 text-[1.85rem] font-semibold tracking-[-0.04em] text-white sm:text-3xl">Welcome back</h1>
            <p className="mt-2 text-sm leading-6 text-zinc-400">Sign in to continue to your Reelity workspace.</p>
          </div>

          <form onSubmit={signIn} className="grid gap-5">
            <label htmlFor="signin-email" className="grid gap-2 text-[11px] font-medium tracking-wide text-zinc-300">
              Email address
              <input
                id="signin-email"
                autoComplete="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                className="h-12 rounded-[8px] border border-white/[0.11] bg-[#0f1012] px-3.5 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors focus:border-lime-300/70 focus:ring-2 focus:ring-lime-300/10"
              />
            </label>

            <div className="grid gap-2 text-[11px] font-medium tracking-wide text-zinc-300">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="signin-password">Password</label>
                <button type="button" disabled={busy} onClick={requestReset} className="text-[11px] font-normal text-zinc-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white disabled:opacity-50">
                  Forgot password?
                </button>
              </div>
              <span className="relative block">
                <input
                  id="signin-password"
                  autoComplete="current-password"
                  type={passwordVisible ? "text" : "password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-[8px] border border-white/[0.11] bg-[#0f1012] px-3.5 pr-12 text-sm text-white outline-none transition-colors focus:border-lime-300/70 focus:ring-2 focus:ring-lime-300/10"
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  aria-pressed={passwordVisible}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-zinc-500 transition-colors hover:text-zinc-200"
                >
                  {passwordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </div>

            <button disabled={busy} className="mt-1 flex h-12 items-center justify-center rounded-[8px] bg-[#d1d5db] px-4 text-sm font-semibold text-[#111214] transition-colors hover:bg-[#eef0f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-wait disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">or</span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <button type="button" disabled={busy} onClick={signInWithGoogle} className="flex h-12 w-full items-center justify-center gap-2.5 rounded-[8px] border border-white/[0.14] bg-[#1b1d20] px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-[#222428] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-wait disabled:opacity-50">
            <svg aria-hidden="true" viewBox="0 0 48 48" className="h-[17px] w-[17px]">
              <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7z" />
              <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4.1 2-7 2-5.4 0-10-3.6-11.6-8.5H5.7v5.2C9 39.5 15.9 44 24 44z" />
              <path fill="#FBBC05" d="M12.4 27.7a12.1 12.1 0 0 1 0-7.4v-5.2H5.7a20 20 0 0 0 0 17.8l6.7-5.2z" />
              <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3l5.8-5.8C34.1 5.9 29.5 4 24 4 15.9 4 9 8.5 5.7 15.1l6.7 5.2c1.6-4.9 6.2-8.2 11.6-8.2z" />
            </svg>
            Continue with Google
          </button>

          <div className="mt-6 flex items-start gap-2.5 border-t border-white/[0.08] pt-5 text-xs leading-5 text-zinc-500">
            <span aria-hidden="true" className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-600" />
            <p>Access is invitation-only. Contact an administrator if you need an account.</p>
          </div>

          {message && (
            <p role="status" aria-live="polite" className="mt-4 rounded-[8px] border border-white/[0.1] bg-[#101113] px-3.5 py-3 text-sm leading-5 text-zinc-300">
              {message}
            </p>
          )}
        </div>

        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-700 lg:hidden">Private team workspace</p>
      </section>
    </main>
  );
}
