"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  role?: string;
  banned?: boolean | null;
  designations?: string[];
  createdAt: string | Date;
};

export default function UsersPage() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async (offset = 0) => {
    const response = await fetch(`/api/users?limit=100&offset=${offset}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "Unable to load user list");
    setUsers((current) => offset > 0 ? [...current, ...(data.users ?? [])] : data.users ?? []);
    setTotalUsers(data.total ?? 0);
  }, []);

  // Initial fetch synchronizes this client-only admin table with the API.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().catch((e) => setError(e instanceof Error ? e.message : "Unable to load users"));
  }, [refresh]);

  async function mutate(method: "PATCH" | "DELETE", payload: Record<string, unknown>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/users", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to update account");
      await refresh();
      setNotice("User management change saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update account");
    } finally {
      setBusy(false);
    }
  }

  async function resendInvite(userEmail: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend", email: userEmail }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to resend invitation");
      setNotice(`Verification and password setup emails resent to ${userEmail}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to resend invitation");
    } finally {
      setBusy(false);
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to send invitation");
      setName("");
      setEmail("");
      setNotice(`Invitation sent to ${email}. The recipient must verify their email and set a password before signing in.`);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to send invitation");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-page px-6 py-8 lg:px-8">
      <header className="border-b border-white/[0.08] pb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-lime-400">Administration</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">Users</h1>
        <p className="mt-2 text-sm text-zinc-400">Invite teammates, manage roles, and disable or remove accounts.</p>
      </header>

      <section className="mt-6 border border-white/10 bg-white/[0.025] p-5">
        <h2 className="font-display text-lg font-medium text-white">Invite a teammate</h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">An invitee receives email verification and password setup links. New users start with the regular-user role.</p>
        <form onSubmit={invite} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="h-10 border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-lime-400/50" />
          <input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" className="h-10 border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-lime-400/50" />
          <button disabled={busy} className="h-10 bg-lime-400 px-4 text-sm font-semibold text-black disabled:opacity-50">Send invite</button>
        </form>
      </section>

      {error && <p role="alert" className="mt-4 border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="mt-4 border border-lime-400/20 bg-lime-400/[0.05] p-3 text-sm text-lime-100">{notice}</p>}

      <section className="mt-6 overflow-hidden border border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">Team accounts · {users.length} of {totalUsers}</h2>
          <button onClick={() => refresh().catch((e) => setError(e.message))} className="text-xs text-zinc-400 hover:text-white">Refresh</button>
        </div>
        <div className="divide-y divide-white/[0.07]">
          {users.map((user) => (
            <article key={user.id} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
              <div className="min-w-0">
                <Link href={`/users/${encodeURIComponent(user.id)}`} className="truncate text-sm font-medium text-white transition-colors hover:text-lime-200">{user.name}</Link>
                <div className="truncate text-xs text-zinc-500">{user.email}</div>
                {user.designations && user.designations.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">
                  {user.designations.map((designation) => <span key={designation} className="border border-lime-300/15 bg-lime-300/[0.04] px-2 py-0.5 text-[9px] uppercase tracking-wide text-lime-100/80">{designation}</span>)}
                </div>}
                <div className="mt-1 text-[10px] uppercase tracking-wider text-zinc-600">
                  {user.banned ? "Disabled" : user.emailVerified ? "Verified" : "Awaiting email verification"} · joined {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-400">
                Role
                <select disabled={busy} value={user.role || "user"} onChange={(e) => mutate("PATCH", { userId: user.id, role: e.target.value })} className="h-9 border border-white/10 bg-[#17181b] px-2 text-white">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <div className="flex gap-2">
                {!user.emailVerified && !user.banned && <button disabled={busy} onClick={() => resendInvite(user.email)} className="h-9 border border-white/10 px-3 text-xs text-zinc-300 hover:bg-white/[0.05] disabled:opacity-50">Resend invite</button>}
                <button disabled={busy} onClick={() => mutate("PATCH", { userId: user.id, banned: !user.banned })} className="h-9 border border-white/10 px-3 text-xs text-zinc-300 hover:bg-white/[0.05] disabled:opacity-50">{user.banned ? "Enable" : "Disable"}</button>
                <button disabled={busy} onClick={() => { if (window.confirm(`Permanently remove ${user.email}?`)) void mutate("DELETE", { userId: user.id }); }} className="h-9 border border-red-300/20 px-3 text-xs text-red-200 hover:bg-red-400/[0.08] disabled:opacity-50">Delete</button>
              </div>
            </article>
          ))}
          {users.length === 0 && <p className="p-5 text-sm text-zinc-500">No accounts found.</p>}
        </div>
        {users.length < totalUsers && <button disabled={busy} onClick={() => refresh(users.length).catch((e) => setError(e.message))} className="w-full border-t border-white/10 px-4 py-3 text-xs text-zinc-400 hover:bg-white/[0.03] hover:text-white disabled:opacity-50">Load more users</button>}
      </section>
    </div>
  );
}
