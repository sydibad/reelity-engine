"use client";

import { FormEvent, useState } from "react";
import { usePathname } from "next/navigation";

export default function ResetPasswordPage() {
  const pathname = usePathname();
  const token = pathname.split("/").filter(Boolean)[1] || "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.message || data?.error || "Reset link is invalid or expired.");
      setMessage("Password updated. You can now sign in.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="public-fullscreen-page -ml-60 flex min-h-screen items-center justify-center bg-[#111214] px-5 py-12 text-zinc-100">
      <section className="w-full max-w-md border border-white/10 bg-[#17181b] p-7 shadow-2xl sm:p-9">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-lime-400">Reelity Outbound</p>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">Set a new password</h1>
        <form onSubmit={submit} className="mt-7 grid gap-4">
          <label className="grid gap-2 text-xs text-zinc-400">New password
            <input autoComplete="new-password" type="password" minLength={12} required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-lime-400/60" />
          </label>
          <button disabled={busy || !token} className="h-11 bg-lime-400 px-4 text-sm font-semibold text-black disabled:opacity-50">{busy ? "Updating…" : "Update password"}</button>
        </form>
        {!token && <p className="mt-4 text-sm text-amber-300">This reset link is missing its token. Request a new one from the sign-in page.</p>}
        {message && <p role="status" className="mt-4 border border-white/10 bg-black/20 p-3 text-sm text-zinc-300">{message}</p>}
      </section>
    </main>
  );
}
