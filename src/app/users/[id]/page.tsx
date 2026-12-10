"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Clock3, KeyRound, LoaderCircle, Save, ShieldCheck, Tag, UserRound, X } from "lucide-react";
import { ACCESS_PERMISSION_DEFINITIONS, type AccessPermission } from "@/lib/access-control";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  banned: boolean;
  createdAt: string;
  updatedAt: string;
};

type HistoryItem = {
  id: number;
  actorId: string | null;
  subjectUserId: string | null;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
  actor: { id: string; name: string; email: string } | null;
};

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const [user, setUser] = useState<UserRecord | null>(null);
  const [permissions, setPermissions] = useState<AccessPermission[]>([]);
  const [designations, setDesignations] = useState<string[]>([]);
  const [designationInput, setDesignationInput] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [nextBefore, setNextBefore] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const load = useCallback(async (before?: number) => {
    const query = new URLSearchParams({ limit: "50" });
    if (before) query.set("before", String(before));
    const response = await fetch(`/api/users/${encodeURIComponent(userId)}?${query}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.error || "Unable to load user");
    setUser(data.user);
    if (!before) {
      setPermissions(data.permissions ?? []);
      setDesignations(data.designations ?? []);
    }
    setHistory((current) => before ? [...current, ...(data.history ?? [])] : data.history ?? []);
    setNextBefore(data.nextBefore ?? null);
  }, [userId]);

  useEffect(() => {
    // Loading the route's initial server data is the intended effect here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load().catch((e) => setError(e instanceof Error ? e.message : "Unable to load user"));
  }, [load]);

  const permissionGroups = useMemo(() => {
    const groups = new Map<string, typeof ACCESS_PERMISSION_DEFINITIONS[number][]>();
    for (const permission of ACCESS_PERMISSION_DEFINITIONS) {
      groups.set(permission.group, [...(groups.get(permission.group) ?? []), permission]);
    }
    return [...groups.entries()];
  }, []);

  function togglePermission(permission: AccessPermission) {
    const prerequisites: Partial<Record<AccessPermission, AccessPermission[]>> = {
      "leads.edit": ["leads.view"],
      "leads.delete": ["leads.view"],
      "leads.send": ["leads.view"],
      "discovery.run": ["discovery.view"],
      "discovery.manage": ["discovery.view"],
      "pipeline.manage": ["leads.view"],
      "scheduler.manage": ["scheduler.view"],
    };
    const dependents: Partial<Record<AccessPermission, AccessPermission[]>> = {
      "leads.view": ["leads.edit", "leads.delete", "leads.send", "pipeline.manage"],
      "discovery.view": ["discovery.run", "discovery.manage"],
      "scheduler.view": ["scheduler.manage"],
    };
    setPermissions((current) => {
      if (current.includes(permission)) {
        return current.filter((item) => item !== permission && !dependents[permission]?.includes(item));
      }
      return [...new Set([...current, permission, ...(prerequisites[permission] ?? [])])];
    });
  }

  function addDesignation(value = designationInput) {
    const label = value.trim().replace(/\s+/g, " ");
    if (!label) return;
    if (label.length > 40 || designations.length >= 20 || designations.some((item) => item.toLocaleLowerCase() === label.toLocaleLowerCase())) {
      setError(label.length > 40 ? "Each designation must be 40 characters or fewer." : designations.length >= 20 ? "A user can have up to 20 designations." : "That designation is already assigned.");
      return;
    }
    setError("");
    setDesignations((current) => [...current, label]);
    setDesignationInput("");
  }

  async function saveDesignations() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ designations }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to save designations");
      setDesignations(data.designations);
      setNotice("User designations saved.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save designations");
    } finally {
      setBusy(false);
    }
  }

  async function savePermissions() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to save access");
      setPermissions(data.permissions);
      setNotice("Access permissions saved.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save access");
    } finally {
      setBusy(false);
    }
  }

  async function passwordAction(action: "set-password" | "reset-email") {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "set-password" && password !== passwordConfirm) throw new Error("Passwords do not match.");
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "reset-email" ? { action } : { action, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Unable to update password");
      setPassword("");
      setPasswordConfirm("");
      setNotice(action === "reset-email" ? "Password reset email sent." : "Password changed. The user's active sessions were revoked.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update password");
    } finally {
      setBusy(false);
    }
  }

  async function loadOlderHistory() {
    if (!nextBefore) return;
    setBusy(true);
    try {
      await load(nextBefore);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load older history");
    } finally {
      setBusy(false);
    }
  }

  if (!user && !error) {
    return <div className="app-page px-6 py-10 text-sm text-zinc-400">Loading user history…</div>;
  }

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      <Link href="/users" className="inline-flex items-center gap-2 text-xs text-zinc-400 transition-colors hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to users
      </Link>

      {user ? <>
        <header className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-lime-300">User record</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{user.name}</h1>
            <p className="mt-1 text-sm text-zinc-400">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-wider">
              <span className="border border-white/10 px-2 py-1 text-zinc-300">{user.role}</span>
              <span className={`border px-2 py-1 ${user.emailVerified ? "border-lime-300/20 text-lime-200" : "border-amber-300/20 text-amber-200"}`}>
                {user.emailVerified ? "Email verified" : "Awaiting verification"}
              </span>
              {user.banned && <span className="border border-red-300/20 px-2 py-1 text-red-200">Disabled</span>}
            </div>
          </div>
          <div className="text-right font-mono text-[10px] uppercase tracking-wider text-zinc-600">
            <div>Joined</div>
            <div className="mt-1 text-zinc-400">{new Date(user.createdAt).toLocaleString()}</div>
          </div>
        </header>
      </> : <p className="mt-6 text-sm text-red-200">{error || "User not found."}</p>}

      {error && user && <p role="alert" className="mt-4 border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="mt-4 border border-lime-400/20 bg-lime-400/[0.05] p-3 text-sm text-lime-100">{notice}</p>}

      {user && <section className="mt-6 border border-white/10 bg-white/[0.02]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Tag className="h-4 w-4 text-lime-300" /> Designation tags</h2>
            <p className="mt-1 text-xs text-zinc-500">Add job titles, positions, or team roles. These labels don’t change account access.</p>
          </div>
          <button type="button" onClick={saveDesignations} disabled={busy} className="inline-flex h-9 items-center gap-2 border border-white/10 px-3 text-xs text-zinc-200 transition-colors hover:bg-white/[0.05] disabled:opacity-40">
            {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save tags
          </button>
        </header>
        <div className="p-5">
          <div className="flex flex-wrap gap-2">
            {designations.map((designation) => <span key={designation} className="inline-flex items-center gap-2 border border-lime-300/20 bg-lime-300/[0.06] px-2.5 py-1.5 text-xs text-lime-100">
              {designation}
              <button type="button" aria-label={`Remove ${designation}`} onClick={() => setDesignations((current) => current.filter((item) => item !== designation))} className="text-lime-100/60 transition-colors hover:text-white"><X className="h-3 w-3" /></button>
            </span>)}
            {designations.length === 0 && <span className="text-xs text-zinc-600">No designation tags assigned.</span>}
          </div>
          <form className="mt-4 flex max-w-xl gap-2" onSubmit={(event) => { event.preventDefault(); addDesignation(); }}>
            <input aria-label="New designation tag" value={designationInput} maxLength={40} onChange={(event) => setDesignationInput(event.target.value)} placeholder="e.g. Outreach Lead, Designer, Sales" className="h-10 min-w-0 flex-1 border border-white/10 bg-[#0f1012] px-3 text-sm text-white placeholder:text-zinc-600" />
            <button type="submit" disabled={!designationInput.trim() || busy} className="h-10 border border-white/10 px-4 text-xs text-zinc-200 transition-colors hover:bg-white/[0.05] disabled:opacity-40">Add tag</button>
          </form>
          <p className="mt-2 text-[10px] text-zinc-600">Up to 20 tags per user, 40 characters each.</p>
        </div>
      </section>}

      {user && <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(380px,0.9fr)]">
        <section className="border border-white/10 bg-white/[0.02]">
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><ShieldCheck className="h-4 w-4 text-lime-300" /> Page and action access</h2>
              <p className="mt-1 text-xs text-zinc-500">Connections and user administration remain administrator-only.</p>
            </div>
            <button type="button" onClick={savePermissions} disabled={busy || user.role === "admin"} className="inline-flex h-9 items-center gap-2 border border-white/10 px-3 text-xs text-zinc-200 hover:bg-white/[0.05] disabled:opacity-40">
              {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save
            </button>
          </header>
          {user.role === "admin" && <p className="m-4 border border-amber-300/20 bg-amber-300/[0.04] p-3 text-xs text-amber-100">Administrators always retain full workspace access.</p>}
          <div className="divide-y divide-white/[0.07]">
            {permissionGroups.map(([group, items]) => (
              <div key={group} className="px-5 py-4">
                <h3 className="mb-3 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-500">{group}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((item) => (
                    <label key={item.key} className={`flex items-start gap-3 text-xs ${user.role === "admin" ? "opacity-50" : "cursor-pointer"}`}>
                      <input type="checkbox" checked={permissions.includes(item.key)} disabled={busy || user.role === "admin"} onChange={() => togglePermission(item.key)} className="mt-0.5 accent-lime-400" />
                      <span className="leading-5 text-zinc-300">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-white/10 bg-white/[0.02]">
          <header className="border-b border-white/10 px-5 py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><KeyRound className="h-4 w-4 text-lime-300" /> Password controls</h2>
            <p className="mt-1 text-xs text-zinc-500">Set a new password directly or send a one-time reset link.</p>
          </header>
          <div className="grid gap-4 p-5">
            <label className="grid gap-2 text-xs text-zinc-300">New password
              <input autoComplete="new-password" type="password" minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 12 characters" className="h-10 border border-white/10 bg-[#0f1012] px-3 text-sm text-white placeholder:text-zinc-600" />
            </label>
            <label className="grid gap-2 text-xs text-zinc-300">Confirm new password
              <input autoComplete="new-password" type="password" minLength={12} maxLength={128} value={passwordConfirm} onChange={(event) => setPasswordConfirm(event.target.value)} placeholder="Re-enter password" className="h-10 border border-white/10 bg-[#0f1012] px-3 text-sm text-white placeholder:text-zinc-600" />
            </label>
            <button type="button" disabled={busy || password.length < 12 || password !== passwordConfirm} onClick={() => passwordAction("set-password")} className="h-10 bg-[#d1d5db] px-4 text-xs font-semibold text-[#111214] transition-colors hover:bg-white disabled:opacity-40">
              Set password and revoke sessions
            </button>
            <button type="button" disabled={busy} onClick={() => passwordAction("reset-email")} className="h-10 border border-white/12 px-4 text-xs text-zinc-200 transition-colors hover:bg-white/[0.04] disabled:opacity-40">
              Send password reset email
            </button>
          </div>
        </section>
      </div>}

      {user && <section className="mt-5 border border-white/10 bg-white/[0.02]">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Clock3 className="h-4 w-4 text-lime-300" /> User history</h2>
            <p className="mt-1 text-xs text-zinc-500">Actions performed by this user and changes made to this account. New activity is retained in the audit log.</p>
          </div>
          <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-zinc-600 sm:flex"><UserRound className="h-3 w-3" /> Audit trail</span>
        </header>
        <div className="divide-y divide-white/[0.06]">
          {history.map((item) => (
            <article key={item.id} className="grid gap-2 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start">
              <div>
                <p className="text-sm text-zinc-200">{item.action}</p>
                <p className="mt-1 text-[11px] text-zinc-600">
                  {item.actorId === user.id ? "Performed by this user" : item.actor ? `By ${item.actor.name} (${item.actor.email})` : item.actorId ? "By a former user" : "System event"}
                  {item.subjectUserId === user.id && item.actorId !== user.id ? " · about this account" : ""}
                  {typeof item.details?.stage === "string" ? ` · ${item.details.stage}` : ""}
                </p>
              </div>
              <time className="font-mono text-[10px] text-zinc-600">{new Date(item.createdAt).toLocaleString()}</time>
            </article>
          ))}
          {history.length === 0 && <p className="px-5 py-8 text-center text-sm text-zinc-500">No recorded activity yet.</p>}
        </div>
        {nextBefore && <button type="button" disabled={busy} onClick={loadOlderHistory} className="w-full border-t border-white/10 px-4 py-3 text-xs text-zinc-400 hover:bg-white/[0.03] disabled:opacity-40">Load older history</button>}
      </section>}
    </div>
  );
}
