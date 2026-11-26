"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Clapperboard,
  FileUp,
  Loader2,
  Mail,
  MailCheck,
  Plug,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Tags,
  Target,
  Trash2,
  Unplug,
  Users,
  Zap,
} from "lucide-react";
import { TAG_PALETTE, resolveTagColor, type TagColorMap } from "@/lib/tag-colors";
import { Btn, cx, Panel, PanelHeader, Toggle } from "@/components/ui";

interface VariantDefinition {
  id: string;
  name: string;
  instruction: string;
  subjectInstruction: string;
  subjectPrefix: string;
  enabled: boolean;
}

interface OfferAttachmentMeta {
  filename: string;
  size: number;
}

type OfferRoute = "podcast" | "standard";

interface SettingsPayload {
  offerAttachments?: Record<OfferRoute, OfferAttachmentMeta | null>;
  secrets: Record<string, string | null>;
  gmailConnected: boolean;
  gmailEmail: string | null;
  gmailReplyScope?: boolean;
  gmailNeedsReconnect?: boolean;
  values: Record<string, string>;
  variants?: Record<string, VariantDefinition>;
}

const K = {
  yt: "YOUTUBE_API_KEY",
  gemini: "GEMINI_API_KEY",
  geminiModel: "GEMINI_MODEL",
  geminiRpm: "GEMINI_RPM",
  geminiBatch: "GEMINI_BATCH_SIZE",
  gmailId: "GMAIL_CLIENT_ID",
  gmailSecret: "GMAIL_CLIENT_SECRET",
  senderName: "SENDER_NAME",
  sendLimit: "SEND_DAILY_LIMIT",
  prompt: "PROMPT_TEMPLATE",
  trackDomain: "TRACKING_DOMAIN",
  trackApiKey: "TRACKING_API_KEY",
  openTracking: "OPEN_TRACKING_ENABLED",
  clickTracking: "CLICK_TRACKING_ENABLED",
  replyTracking: "REPLY_TRACKING_ENABLED",
  hunterKey: "HUNTER_API_KEY",
  publicUrl: "PUBLIC_APP_URL",
  abEnabled: "AB_TEST_ENABLED",
  senderPool: "SENDER_POOL",
  senderRotation: "SENDER_ROTATION_ENABLED",
  autoSendEnabled: "AUTO_SEND_ENABLED",
  autoSendInterval: "AUTO_SEND_INTERVAL_MIN",
  autoSendStart: "AUTO_SEND_START_HOUR",
  autoSendEnd: "AUTO_SEND_END_HOUR",
  followupEnabled: "AUTO_FOLLOW_UP_ENABLED",
  followupDelay: "FOLLOWUP_DELAY_DAYS",
  followupMax: "FOLLOWUP_MAX_COUNT",
  localBase: "LOCAL_LLM_BASE_URL",
  localModel: "LOCAL_LLM_MODEL",
};

function SecretInput({
  value,
  masked,
  onChange,
  placeholder,
}: {
  value: string;
  masked: string | null;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={masked ? `${masked} (saved — type to replace)` : placeholder ?? "paste here"}
      autoComplete="off"
      className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
    />
  );
}

function TestResult({ result }: { result: { ok: boolean; text: string } | null }) {
  if (!result) return null;
  return (
    <div
      className={cx(
        "animate-fade-up mt-2 flex items-start gap-2 border px-3 py-2 font-mono text-[10px] leading-relaxed",
        result.ok
          ? "border-signal/40 bg-signal/5 text-signal"
          : "border-danger/40 bg-danger/5 text-danger"
      )}
    >
      {result.ok ? (
        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" />
      ) : (
        <CircleAlert className="mt-0.5 h-3 w-3 shrink-0" />
      )}
      {result.text}
    </div>
  );
}

interface SuppressionItem {
  email: string;
  reason: string;
  note: string | null;
  ts: string;
}

interface TagSummary {
  tag: string;
  count: number;
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [uploadingOffer, setUploadingOffer] = useState<OfferRoute | null>(null);
  const [offerAttachments, setOfferAttachments] = useState<Record<OfferRoute, OfferAttachmentMeta | null>>({ podcast: null, standard: null });
  const [redirectUri, setRedirectUri] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState("");

  // A/B variants
  const [variants, setVariants] = useState<Record<string, VariantDefinition>>({});
  const [savingVariants, setSavingVariants] = useState(false);

  // Suppression
  const [suppressions, setSuppressions] = useState<SuppressionItem[]>([]);
  const [newSuppression, setNewSuppression] = useState("");

  // Tags
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [tagColors, setTagColors] = useState<TagColorMap>({});
  const [usedTags, setUsedTags] = useState<TagSummary[]>([]);
  const [newTag, setNewTag] = useState("");

  // Follow-ups
  const [followups, setFollowups] = useState<{
    enabled: boolean;
    delayDays: number;
    maxCount: number;
    due: number;
    eligible: number;
  } | null>(null);

  // Replies
  const [replySync, setReplySync] = useState<{ lastSyncAt: string | null; genuine: number } | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/settings");
    const d = await res.json();
    setData(d);
    setOfferAttachments(d.offerAttachments ?? { podcast: null, standard: null });
    setDefaultPrompt(d.values[K.prompt] ?? "");
    setVariants(d.variants ?? {});
    setForm((f) => ({
      ...f,
      [K.geminiModel]: f[K.geminiModel] ?? d.values[K.geminiModel] ?? "",
      [K.geminiRpm]: f[K.geminiRpm] ?? d.values[K.geminiRpm] ?? "",
      [K.geminiBatch]: f[K.geminiBatch] ?? d.values[K.geminiBatch] ?? "",
      LLM_PROVIDER: f.LLM_PROVIDER ?? d.values.LLM_PROVIDER ?? "gemini",
      [K.localBase]: f[K.localBase] ?? d.values[K.localBase] ?? "",
      [K.localModel]: f[K.localModel] ?? d.values[K.localModel] ?? "",
      LOCAL_LLM_API_KEY: f.LOCAL_LLM_API_KEY ?? d.values.LOCAL_LLM_API_KEY ?? "",
      [K.trackDomain]: f[K.trackDomain] ?? d.values[K.trackDomain] ?? "",
      [K.openTracking]: f[K.openTracking] ?? d.values[K.openTracking] ?? "false",
      [K.clickTracking]: f[K.clickTracking] ?? d.values[K.clickTracking] ?? "false",
      [K.replyTracking]: f[K.replyTracking] ?? d.values[K.replyTracking] ?? "false",
      [K.hunterKey]: f[K.hunterKey] ?? d.values[K.hunterKey] ?? "",
      [K.senderName]: f[K.senderName] ?? d.values[K.senderName] ?? "",
      [K.sendLimit]: f[K.sendLimit] ?? d.values[K.sendLimit] ?? "",
      [K.prompt]: f[K.prompt] ?? d.values[K.prompt] ?? "",
      [K.publicUrl]: f[K.publicUrl] ?? d.values[K.publicUrl] ?? "",
      [K.abEnabled]: f[K.abEnabled] ?? d.values[K.abEnabled] ?? "true",
      [K.senderPool]: f[K.senderPool] ?? d.values[K.senderPool] ?? "",
      [K.senderRotation]: f[K.senderRotation] ?? d.values[K.senderRotation] ?? "false",
      [K.autoSendInterval]: f[K.autoSendInterval] ?? d.values[K.autoSendInterval] ?? "5",
      [K.autoSendStart]: f[K.autoSendStart] ?? d.values[K.autoSendStart] ?? "9",
      [K.autoSendEnd]: f[K.autoSendEnd] ?? d.values[K.autoSendEnd] ?? "17",
      [K.followupEnabled]: f[K.followupEnabled] ?? d.values[K.followupEnabled] ?? "false",
      [K.followupDelay]: f[K.followupDelay] ?? d.values[K.followupDelay] ?? "4",
      [K.followupMax]: f[K.followupMax] ?? d.values[K.followupMax] ?? "2",
    }));
  }, []);

  const loadExtras = useCallback(async () => {
    const [sup, tags, fu, replies] = await Promise.all([
      fetch("/api/suppressions").then((r) => r.json()).catch(() => ({ items: [] })),
      fetch("/api/tags").then((r) => r.json()).catch(() => ({ custom: [], used: [] })),
      fetch("/api/followups").then((r) => r.json()).catch(() => null),
      fetch("/api/replies").then((r) => r.json()).catch(() => null),
    ]);
    setSuppressions(sup.items ?? []);
    setCustomTags(tags.custom ?? []);
    setTagColors(tags.colors ?? {});
    setUsedTags(tags.used ?? []);
    if (fu && !fu.error) setFollowups(fu);
    if (replies && !replies.error) setReplySync(replies.stats ?? null);
  }, []);

  useEffect(() => {
    setRedirectUri(`${window.location.origin}/api/gmail/callback`);
    const params = new URLSearchParams(window.location.search);
    const gmail = params.get("gmail");
    if (gmail === "connected")
      setFlash(
        "Gmail connected successfully. Reply, bounce and unsubscribe detection are now live — this connection requested the gmail.readonly scope."
      );
    if (gmail === "error") setFlash("Gmail connection failed — check client ID/secret and redirect URI.");
    if (gmail === "missing_credentials") setFlash("Save your Gmail client ID and secret first, then connect.");
    load();
    loadExtras();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const uploadOfferPdf = async (route: OfferRoute, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingOffer(route);
    try {
      const body = new FormData();
      body.set("route", route);
      body.set("file", file);
      const res = await fetch("/api/settings/attachments", { method: "POST", body });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "PDF upload failed.");
      await load();
      setFlash(`${route === "podcast" ? "Podcast" : "Standard YouTube"} PDF saved. New drafts and sends will use it.`);
    } catch (error) {
      setFlash(error instanceof Error ? error.message : "PDF upload failed.");
    } finally {
      setUploadingOffer(null);
      setTimeout(() => setFlash(null), 6000);
    }
  };

  const removeOfferPdf = async (route: OfferRoute) => {
    const label = route === "podcast" ? "podcast" : "standard YouTube";
    if (!window.confirm(`Remove the ${label} offer PDF?`)) return;
    setUploadingOffer(route);
    try {
      const res = await fetch("/api/settings/attachments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ route }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Could not remove the PDF.");
      await load();
      setFlash(`${route === "podcast" ? "Podcast" : "Standard YouTube"} PDF removed.`);
    } catch (error) {
      setFlash(error instanceof Error ? error.message : "Could not remove the PDF.");
    } finally {
      setUploadingOffer(null);
      setTimeout(() => setFlash(null), 6000);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) setFlash(d.error ?? "Save failed");
      else {
        setFlash("Saved to the database. Form values override .env for every setting shown here.");
        setForm((f) => ({
          ...f,
          [K.yt]: "",
          [K.gemini]: "",
          [K.gmailId]: "",
          [K.gmailSecret]: "",
          [K.trackApiKey]: "",
          [K.hunterKey]: "",
        }));
        await load();
      }
    } finally {
      setSaving(false);
      setTimeout(() => setFlash(null), 6000);
    }
  };

  const test = async (service: string) => {
    setTesting(service);
    try {
      const res = await fetch("/api/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service }),
      });
      const d = await res.json();
      setTestResults((r) => ({
        ...r,
        [service]: { ok: Boolean(d.ok), text: d.ok ? d.detail : d.error },
      }));
    } finally {
      setTesting(null);
    }
  };

  const disconnectGmail = async () => {
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disconnectGmail: true }),
    });
    setFlash("Gmail disconnected.");
    await load();
  };

  const saveVariants = async () => {
    setSavingVariants(true);
    try {
      const res = await fetch("/api/variants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          variants,
          enabled: (form[K.abEnabled] ?? "true") === "true",
        }),
      });
      const d = await res.json();
      if (d.error) setFlash(d.error);
      else {
        setVariants(d.variants ?? variants);
        setFlash("A/B variants saved. New leads get assigned 50/50 at generation time.");
      }
    } finally {
      setSavingVariants(false);
      setTimeout(() => setFlash(null), 5000);
    }
  };

  const backfill = async () => {
    const res = await fetch("/api/variants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "backfill" }),
    });
    const d = await res.json();
    setFlash(d.error ? d.error : `Assigned variants to ${d.assigned ?? 0} existing lead(s).`);
  };

  const addSuppression = async () => {
    if (!newSuppression.trim()) return;
    const res = await fetch("/api/suppressions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newSuppression.trim(), reason: "manual" }),
    });
    const d = await res.json();
    if (d.error) setFlash(d.error);
    else {
      setSuppressions(d.items ?? []);
      setNewSuppression("");
    }
  };

  const removeSuppression = async (email: string) => {
    const res = await fetch("/api/suppressions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remove: email }),
    });
    const d = await res.json();
    if (!d.error) setSuppressions((s) => s.filter((x) => x.email !== email));
  };

  const addTag = async () => {
    if (!newTag.trim()) return;
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add", tag: newTag.trim() }),
    });
    const d = await res.json();
    if (!d.error) {
      setCustomTags(d.custom ?? []);
      setUsedTags(d.used ?? []);
      if (d.colors) setTagColors(d.colors);
      setNewTag("");
    }
  };

  /** Sets (or clears, when color is null) a tag's colour. */
  const setColor = async (tag: string, color: string | null) => {
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "color", tag, color }),
    });
    const d = await res.json().catch(() => ({}));
    if (d.colors) setTagColors(d.colors);
  };

  const removeTag = async (tag: string) => {
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove", tag }),
    });
    const d = await res.json();
    if (!d.error) {
      setCustomTags(d.custom ?? []);
      setUsedTags(d.used ?? []);
    }
  };

  const saveFollowups = async (enabled: boolean) => {
    const res = await fetch("/api/followups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        enabled,
        delayDays: parseInt(form[K.followupDelay] ?? "4", 10) || 4,
        maxCount: parseInt(form[K.followupMax] ?? "2", 10) || 2,
      }),
    });
    const d = await res.json();
    if (d.error) setFlash(d.error);
    else {
      setFollowups(d);
      set(K.followupEnabled, enabled ? "true" : "false");
      setFlash(enabled ? "Follow-ups enabled." : "Follow-up settings saved.");
    }
  };

  const runReplySync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const d = await res.json();
      if (d.error) setFlash(d.error);
      else {
        const r = d.result ?? {};
        setFlash(
          `Reply sync: ${r.genuineReplies ?? 0} replies · ${r.autoReplies ?? 0} auto · ${
            r.outOfOffice ?? 0
          } OOO · ${r.hardBounces ?? 0} hard/${r.softBounces ?? 0} soft bounces · ${
            r.unsubscribes ?? 0
          } unsubscribes (${r.scanned ?? 0} scanned, ${r.duplicates ?? 0} already seen)`
        );
      }
      await loadExtras();
    } finally {
      setSyncing(false);
      setTimeout(() => setFlash(null), 8000);
    }
  };

  const field = (
    label: string,
    key: string,
    opts: { masked?: string | null; secret?: boolean; hint?: string } = {}
  ) => (
    <div className="mt-3">
      <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">{label}</div>
      {opts.secret ? (
        <SecretInput value={form[key] ?? ""} masked={opts.masked ?? null} onChange={(v) => set(key, v)} />
      ) : (
        <input
          value={form[key] ?? ""}
          onChange={(e) => set(key, e.target.value)}
          className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
        />
      )}
      {opts.hint && <div className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-600">{opts.hint}</div>}
    </div>
  );

  const toggleRow = (
    label: string,
    sub: string,
    key: string,
    onChange?: (v: boolean) => void
  ) => (
    <div className="flex items-center justify-between glass-2 px-3 py-2.5">
      <div>
        <div className="text-[12px] font-medium text-zinc-200">{label}</div>
        <div className="mt-0.5 font-mono text-[9px] text-zinc-600">{sub}</div>
      </div>
      <Toggle
        checked={form[key] === "true"}
        onChange={(v) => {
          set(key, v ? "true" : "false");
          onChange?.(v);
        }}
      />
    </div>
  );

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / CONNECTIONS
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            Connections
          </h1>
        </div>
        <Btn variant="accent" loading={saving} onClick={save}>
          <Save className="h-3.5 w-3.5" /> Save all
        </Btn>
      </div>

      {/* Precedence notice */}
      <div className="mt-4 border border-warn/30 bg-warn/5 px-4 py-3 font-mono text-[10px] leading-relaxed text-warn/90">
        <span className="font-semibold">These values are saved to the database and override .env.</span>{" "}
        If you also set a variable in <span className="text-warn">.env</span>, the value shown and saved
        on this page wins. Leave a field blank to fall back to .env. Secrets are never shown in full —
        only a masked preview.
      </div>

      {flash && (
        <div className="animate-fade-up mt-4 border border-white/[0.12] bg-panel2 px-4 py-3 font-mono text-[11px] text-zinc-200">
          {flash}
        </div>
      )}

      {data?.gmailNeedsReconnect && (
        <div className="mt-4 flex items-start gap-3 border border-danger/50 bg-danger/10 px-4 py-3">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <div className="font-mono text-[10px] leading-relaxed text-danger">
            <span className="font-semibold">
              Gmail must be reconnected before reply tracking can work.
            </span>{" "}
            The stored grant does not include the <span className="font-semibold">gmail.readonly</span>{" "}
            scope, which reply, bounce and unsubscribe detection require. Click{" "}
            <span className="font-semibold">Reconnect Gmail</span> below and approve the read access
            request.
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* YouTube */}
        <Panel>
          <PanelHeader
            title="01 · YouTube Data API v3"
            right={
              data?.secrets[K.yt] ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-signal">
                  <span className="h-1 w-1 rounded-full bg-signal" /> Configured
                </span>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">Not set</span>
              )
            }
          />
          <div className="p-4">
            <div className="flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <Clapperboard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                console.cloud.google.com → create project → enable{" "}
                <span className="text-zinc-300">YouTube Data API v3</span> → Credentials → Create API
                key. Required for lead discovery and the last-20-videos research.
              </span>
            </div>
            {field("API key", K.yt, { secret: true, masked: data?.secrets[K.yt] })}
            <div className="mt-3">
              <Btn onClick={() => test("youtube")} loading={testing === "youtube"} disabled={!data?.secrets[K.yt] && !form[K.yt]}>
                <Zap className="h-3.5 w-3.5" /> Test connection
              </Btn>
              <TestResult result={testResults.youtube ?? null} />
            </div>
          </div>
        </Panel>

        {/* Personalization engine */}
        <Panel>
          <PanelHeader
            title="02 · Personalization engine"
            right={
              <span
                className={cx(
                  "font-mono text-[9px] uppercase tracking-[0.15em]",
                  (form.LLM_PROVIDER ?? "gemini") === "local" ? "text-accent" : "text-signal"
                )}
              >
                {(form.LLM_PROVIDER ?? "gemini") === "local" ? "Local · no quotas" : "Gemini cloud"}
              </span>
            }
          />
          <div className="p-4">
            <div className="flex gap-2">
              {(
                [
                  ["gemini", "Gemini (cloud)"],
                  ["local", "Local model"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => set("LLM_PROVIDER", id)}
                  className={cx(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em]",
                    (form.LLM_PROVIDER ?? "gemini") === id
                      ? "border-accent/35 bg-accent/12 text-white"
                      : "border-white/[0.08] text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {(form.LLM_PROVIDER ?? "gemini") === "gemini" ? (
              <>
                {field("Gemini API key", K.gemini, { secret: true, masked: data?.secrets[K.gemini] })}
                {field("Model", K.geminiModel)}
                {field("Prospects per request", K.geminiBatch, {
                  hint: "THE rate-limit fix: 8 prospects analyzed per Gemini call.",
                })}
                {field("Requests per minute", K.geminiRpm, {
                  hint: "Free tier ≈ 10/min on flash — 8 is the safe pace.",
                })}
                <div className="mt-3">
                  <Btn onClick={() => test("gemini")} loading={testing === "gemini"} disabled={!data?.secrets[K.gemini] && !form[K.gemini]}>
                    <Zap className="h-3.5 w-3.5" /> Test connection
                  </Btn>
                  <TestResult result={testResults.gemini ?? null} />
                </div>
              </>
            ) : (
              <>
                {field("Base URL", K.localBase, { hint: "LM Studio http://localhost:1234/v1" })}
                {field("Model name", K.localModel)}
                {field("API key (optional)", "LOCAL_LLM_API_KEY")}
                <div className="mt-3">
                  <Btn onClick={() => test("local")} loading={testing === "local"}>
                    <Zap className="h-3.5 w-3.5" /> Test connection
                  </Btn>
                  <TestResult result={testResults.local ?? null} />
                </div>
              </>
            )}
          </div>
        </Panel>

        {/* Gmail */}
        <Panel>
          <PanelHeader
            title="03 · Gmail OAuth"
            right={
              data?.gmailConnected ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-signal">
                  <span className="h-1 w-1 rounded-full bg-signal" /> {data.gmailEmail ?? "Connected"}
                </span>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">Not connected</span>
              )
            }
          />
          <div className="p-4">
            <div className="flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                Google Cloud → APIs &amp; Services → enable <span className="text-zinc-300">Gmail API</span>{" "}
                → Credentials → Create OAuth client ID (Web application). Add this exact redirect URI:
              </span>
            </div>
            <div className="mt-2 select-all border border-white/[0.09] bg-void px-3 py-2 font-mono text-[11px] text-accent">
              {redirectUri || "…"}
            </div>
            {field("OAuth client ID", K.gmailId, { secret: true, masked: data?.secrets[K.gmailId] })}
            {field("OAuth client secret", K.gmailSecret, { secret: true, masked: data?.secrets[K.gmailSecret] })}
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="/api/gmail/auth"
                className="inline-flex cursor-pointer items-center gap-2 border border-signal bg-signal px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-void transition-all hover:bg-[#b8f35a]"
              >
                <Plug className="h-3.5 w-3.5" />
                {data?.gmailConnected ? "Reconnect Gmail" : "Connect Gmail"}
              </a>
              {data?.gmailConnected && (
                <>
                  <Btn onClick={() => test("gmail")} loading={testing === "gmail"}>
                    <Zap className="h-3.5 w-3.5" /> Test
                  </Btn>
                  <Btn variant="danger" onClick={disconnectGmail}>
                    <Unplug className="h-3.5 w-3.5" /> Disconnect
                  </Btn>
                </>
              )}
            </div>
            <div className="mt-3 border border-warn/30 bg-warn/5 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-warn/85">
              <span className="font-semibold">
                Reply tracking needs the gmail.readonly scope
                {data?.gmailReplyScope ? " — granted ✓" : " — not granted yet"}.
              </span>{" "}
              It is requested by this app&apos;s OAuth flow. If you connected Gmail before reply
              tracking shipped, you must <span className="font-semibold">reconnect Gmail</span> so
              Google grants the scope — otherwise reply, bounce and unsubscribe detection stays at
              zero.
            </div>
            <TestResult result={testResults.gmail ?? null} />
          </div>
        </Panel>

        {/* Sending rules */}
        <Panel>
          <PanelHeader title="04 · Sending rules" />
          <div className="p-4">
            {field("Sender name (email sign-off)", K.senderName, {
              hint: 'Signs every generated email as "{name} — Reelity".',
            })}
            {field("Daily send limit", K.sendLimit, {
              hint: "Enforced in code by the send stage and the auto-sender. Default 40.",
            })}
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Drip interval (min)
                </div>
                <input
                  type="number"
                  min={0}
                  max={240}
                  value={form[K.autoSendInterval] ?? "5"}
                  onChange={(e) => set(K.autoSendInterval, e.target.value)}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
                <div className="mt-1 font-mono text-[9px] text-zinc-700">enforced before every send</div>
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Window start
                </div>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={form[K.autoSendStart] ?? "9"}
                  onChange={(e) => set(K.autoSendStart, e.target.value)}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Window end
                </div>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={form[K.autoSendEnd] ?? "17"}
                  onChange={(e) => set(K.autoSendEnd, e.target.value)}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
            </div>
            <div className="mt-3">
              {toggleRow(
                "Auto-send (drip)",
                "Sends one approved email at a time, inside the window",
                K.autoSendEnabled
              )}
            </div>
            <div className="mt-3 border border-warn/30 bg-warn/5 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-warn/80">
              The daily limit, the drip interval and the sending window are all enforced in code
              (<span className="text-warn">src/lib/sending.ts</span>) — the manual send button cannot
              bypass them. Every email also carries an opt-out line and suppressed addresses are
              skipped automatically.
            </div>
          </div>
        </Panel>

        {/* Multi-sender rotation */}
        <Panel>
          <PanelHeader
            title="05 · Multi-sender rotation"
            right={<Users className="h-3.5 w-3.5 text-zinc-600" />}
          />
          <div className="p-4">
            <div className="glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              One sender per line, either{" "}
              <span className="text-zinc-300">Reelity &lt;hello@reelity.io&gt;</span> or a bare address.
              Use the display name before the address to choose an alias name; bare addresses use the
              local part, and the primary account keeps its Gmail profile name. Add each address to
              the connected Gmail account under Settings → Accounts and Import →{" "}
              <span className="text-zinc-300">Send mail as</span> and verify it first; POP alone only
              retrieves incoming mail. Prefix a line with <span className="text-zinc-300">-</span> to
              disable it. Rotation uses the sender with the fewest sends in the last 24 hours as the
              actual From address for app-created drafts, sends, and follow-ups. Gmail still sends
              through the connected account and rejects aliases that are not authorized.
            </div>
            <div className="mt-3">
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Sender pool
              </div>
              <textarea
                value={form[K.senderPool] ?? ""}
                onChange={(e) => set(K.senderPool, e.target.value)}
                rows={4}
                placeholder={"Alex <alex@reelity.io>\nSam <sam@reelity.io>"}
                className="w-full resize-y border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700"
              />
            </div>
            <div className="mt-3">
              {toggleRow(
                "Enable rotation",
                "Needs at least two senders in the pool",
                K.senderRotation
              )}
            </div>
          </div>
        </Panel>

        {/* Reply tracking */}
        <Panel>
          <PanelHeader
            title="06 · Reply, bounce &amp; unsubscribe detection"
            right={<MailCheck className="h-3.5 w-3.5 text-zinc-600" />}
          />
          <div className="p-4">
            <div className="glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Polls Gmail through the existing OAuth every ~2 minutes with an incremental cursor
              (safe to run twice). Messages are matched by thread id, then In-Reply-To/References,
              then sender address, and classified as genuine reply, auto-reply, out-of-office, hard
              or soft bounce, or unsubscribe request. Hard bounces and unsubscribes are added to the
              suppression list automatically.
            </div>
            <div className="mt-3">
              {toggleRow(
                "Enable reply tracking",
                "Requires Gmail reconnected with the readonly scope",
                K.replyTracking
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Btn onClick={runReplySync} loading={syncing}>
                <RotateCcw className="h-3.5 w-3.5" /> Poll Gmail now
              </Btn>
              <Btn onClick={() => test("replies")} loading={testing === "replies"}>
                <Zap className="h-3.5 w-3.5" /> Test access
              </Btn>
              <span className="font-mono text-[10px] text-zinc-600">
                {replySync?.lastSyncAt
                  ? `Last poll: ${new Date(replySync.lastSyncAt).toLocaleString()}`
                  : "No poll yet"}
                {replySync ? ` · ${replySync.genuine} genuine replies recorded` : ""}
              </span>
            </div>
            <TestResult result={testResults.replies ?? null} />
          </div>
        </Panel>

        {/* A/B testing */}
        <Panel className="xl:col-span-2">
          <div id="ab-testing" />
          <PanelHeader
            title="07 · A/B testing"
            right={
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-600">
                  enabled
                </span>
                <Toggle
                  checked={(form[K.abEnabled] ?? "true") === "true"}
                  onChange={(v) => set(K.abEnabled, v ? "true" : "false")}
                />
              </div>
            }
          />
          <div className="p-4">
            <div className="glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Define two treatments. Each new lead is assigned 50/50 (whichever variant has fewer
              leads gets the next one) at generation time, and the assignment is{" "}
              <span className="text-zinc-300">never changed afterwards</span>. The variant&apos;s
              instruction is injected into the generation prompt; the optional subject prefix is
              applied to the subject line.
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {Object.values(variants)
                .sort((a, b) => a.id.localeCompare(b.id))
                .map((v) => (
                  <div key={v.id} className="border border-white/[0.09] bg-void p-3">
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                        Variant {v.id}
                      </div>
                      <Toggle
                        checked={v.enabled !== false}
                        onChange={(enabled) =>
                          setVariants((prev) => ({ ...prev, [v.id]: { ...prev[v.id], enabled } }))
                        }
                      />
                    </div>
                    <div className="mt-2 space-y-2">
                      <div>
                        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                          Name
                        </div>
                        <input
                          value={v.name}
                          onChange={(e) =>
                            setVariants((prev) => ({ ...prev, [v.id]: { ...prev[v.id], name: e.target.value } }))
                          }
                          className="w-full glass px-2.5 py-1.5 font-mono text-[11px] text-zinc-200"
                        />
                      </div>
                      <div>
                        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                          Prompt instruction
                        </div>
                        <textarea
                          value={v.instruction}
                          onChange={(e) =>
                            setVariants((prev) => ({
                              ...prev,
                              [v.id]: { ...prev[v.id], instruction: e.target.value },
                            }))
                          }
                          rows={3}
                          className="w-full resize-y glass px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-zinc-200"
                        />
                      </div>
                      <div>
                        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                          Subject instruction
                        </div>
                        <input
                          value={v.subjectInstruction}
                          onChange={(e) =>
                            setVariants((prev) => ({
                              ...prev,
                              [v.id]: { ...prev[v.id], subjectInstruction: e.target.value },
                            }))
                          }
                          className="w-full glass px-2.5 py-1.5 font-mono text-[11px] text-zinc-200"
                        />
                      </div>
                      <div>
                        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                          Subject prefix (optional)
                        </div>
                        <input
                          value={v.subjectPrefix}
                          onChange={(e) =>
                            setVariants((prev) => ({
                              ...prev,
                              [v.id]: { ...prev[v.id], subjectPrefix: e.target.value },
                            }))
                          }
                          placeholder="e.g. Quick question — "
                          className="w-full glass px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 placeholder:text-zinc-700"
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn variant="accent" loading={savingVariants} onClick={saveVariants}>
                <Save className="h-3.5 w-3.5" /> Save variants
              </Btn>
              <Btn onClick={backfill}>
                <Target className="h-3.5 w-3.5" /> Assign variants to existing leads
              </Btn>
              <span className="font-mono text-[10px] text-zinc-600">
                Send a minimum of 100 emails per variant before trusting a result.
              </span>
            </div>
          </div>
        </Panel>

        {/* Follow-ups */}
        <Panel>
          <PanelHeader title="08 · Follow-ups" />
          <div className="p-4">
            <div className="glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Implemented — not a placeholder. A sent lead that has not replied is followed up in the
              same Gmail thread after the delay, up to the max count. Replies, bounces,
              unsubscribes and suppressions stop the sequence automatically.
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Delay (days)
                </div>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={form[K.followupDelay] ?? "4"}
                  onChange={(e) => set(K.followupDelay, e.target.value)}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Max follow-ups
                </div>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={form[K.followupMax] ?? "2"}
                  onChange={(e) => set(K.followupMax, e.target.value)}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
            </div>
            <div className="mt-3">
              {toggleRow(
                "Enable follow-ups",
                followups
                  ? `${followups.eligible} eligible · ${followups.due} due now`
                  : "Runs from the scheduler tick",
                K.followupEnabled,
                (v) => void saveFollowups(v)
              )}
            </div>
          </div>
        </Panel>

        {/* Tracking */}
        <Panel>
          <PanelHeader title="09 · Outcome tracking (Cloudflare)" />
          <div className="p-4">
            <div className="flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                Deploy the Cloudflare Worker from the <span className="text-zinc-300">worker/</span>{" "}
                directory. Events are synced into your local database every minute.
              </span>
            </div>
            {field("Tracking domain", K.trackDomain, {
              hint: "Normalized on save to https:// + no trailing slash, e.g. https://track.yourdomain.com",
            })}
            {field("Tracking API key", K.trackApiKey, {
              secret: true,
              masked: data?.secrets[K.trackApiKey],
              hint: "The Bearer token you set as a Cloudflare secret.",
            })}
            {field("Public app URL (opt-out link)", K.publicUrl, {
              hint: "Used to build the unsubscribe footer link, e.g. https://app.yourdomain.com",
            })}
            <div className="mt-3 grid grid-cols-2 gap-3">
              {toggleRow("Open tracking", "1x1 pixel in the HTML part", K.openTracking)}
              {toggleRow("Click tracking", "wraps HTTP(S) links on app sends", K.clickTracking)}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Btn onClick={() => test("tracking")} loading={testing === "tracking"}>
                <Zap className="h-3.5 w-3.5" /> Test full click path
              </Btn>
              <span className="font-mono text-[10px] text-zinc-600">Creates and follows a test redirect; no email is sent.</span>
            </div>
            <TestResult result={testResults.tracking ?? null} />
            <div className="mt-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Click tracking applies only to new emails sent through the app while the toggle is on,
              and only rewrites explicit HTTP(S) links in the message body. Gmail drafts sent
              manually and emails already sent are not retrofitted. A test redirect is excluded
              from prospect click reports; real stats appear after a recipient clicks a tracked link.
            </div>
            <div className="mt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
              Scanner and proxy opens are recorded separately and shown as “possible opens” — they
              are excluded from the main open rate.
            </div>
          </div>
        </Panel>

        {/* Route-specific offer PDFs */}
        <Panel>
          <PanelHeader title="Offer PDFs · automatic by email route" />
          <div className="p-4">
            <div className="mb-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Upload the collateral once; it is stored with app settings and attached to both Gmail drafts and sent emails. Podcast routing gets the podcast PDF; standard YouTube routing gets the standard PDF. Re-upload anytime to replace a file. Maximum 8 MB per PDF.
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {(["podcast", "standard"] as const).map((route) => {
                const metadata = offerAttachments[route];
                const label = route === "podcast" ? "Podcast offer PDF" : "Standard YouTube offer PDF";
                return (
                  <div key={route} className="border border-white/[0.09] bg-void p-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300">{label}</div>
                    <div className="mt-1 min-h-8 font-mono text-[10px] text-zinc-600">
                      {metadata ? `${metadata.filename} · ${(metadata.size / 1024 / 1024).toFixed(2)} MB` : "No PDF uploaded — emails in this route will have no attachment."}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-accent/30 bg-accent/10 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-200 hover:border-accent/60">
                        <FileUp className="h-3.5 w-3.5" />
                        {uploadingOffer === route ? "Uploading…" : metadata ? "Replace PDF" : "Upload PDF"}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          disabled={uploadingOffer !== null}
                          onChange={(event) => void uploadOfferPdf(route, event)}
                        />
                      </label>
                      {metadata && (
                        <Btn variant="danger" disabled={uploadingOffer !== null} onClick={() => void removeOfferPdf(route)}>
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </Btn>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>

        {/* Email finder */}
        <Panel>
          <PanelHeader title="10 · Email finder (Hunter)" />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-accent/40 bg-accent/5 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-400">
              <span>
                <span className="text-accent">The app never calls Hunter on its own.</span> There is no
                automatic verification and no background lookup — the only thing that spends a credit is
                the <span className="text-zinc-200">Find email</span> button on a lead, and only when you
                press it. That keeps your Hunter credits for your own manual work.
              </span>
            </div>
            <div className="mt-3 flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                <span className="text-zinc-300">Find email</span> derives the channel&apos;s company
                domain (from its description or links) and runs a single Hunter{" "}
                <span className="text-zinc-300">domain-search</span>. YouTube, social and mail hosts are
                skipped because Hunter returns nothing for them — so no credit is wasted there. If the
                lead already has an address the button is disabled.
              </span>
            </div>
            {field("Hunter.io API key", K.hunterKey, {
              secret: true,
              masked: data?.secrets[K.hunterKey],
              hint: "hunter.io → API → Your API key. Optional — without a key the Find email button stays disabled.",
            })}
            <div className="mt-3">
              <Btn onClick={() => test("hunter")} loading={testing === "hunter"}>
                <Zap className="h-3.5 w-3.5" /> Check key is saved
              </Btn>
              <TestResult result={testResults.hunter ?? null} />
            </div>
          </div>
        </Panel>

        {/* Suppression list */}
        <Panel>
          <PanelHeader
            title="11 · Suppression list"
            right={<ShieldAlert className="h-3.5 w-3.5 text-zinc-600" />}
          />
          <div className="p-4">
            <div className="flex gap-2">
              <input
                value={newSuppression}
                onChange={(e) => setNewSuppression(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSuppression()}
                placeholder="email@domain.com"
                className="flex-1 border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
              />
              <Btn onClick={addSuppression} disabled={!newSuppression.trim()}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Btn>
            </div>
            <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-white/[0.08]">
              {suppressions.length === 0 && (
                <div className="px-3 py-4 text-center font-mono text-[10px] text-zinc-600">
                  No suppressed addresses yet. Hard bounces and unsubscribe requests appear here
                  automatically.
                </div>
              )}
              {suppressions.map((s) => (
                <div
                  key={s.email}
                  className="flex items-center justify-between border-b border-white/[0.055] px-3 py-2 last:border-0"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono text-[11px] text-zinc-200">{s.email}</div>
                    <div className="font-mono text-[9px] text-zinc-600">
                      {s.reason.replace("_", " ")} · {new Date(s.ts).toLocaleDateString()}
                      {s.note ? ` · ${s.note.slice(0, 60)}` : ""}
                    </div>
                  </div>
                  <button
                    onClick={() => removeSuppression(s.email)}
                    className="cursor-pointer text-zinc-600 hover:text-danger"
                    title="Remove from suppression list"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        {/* Custom tags */}
        <Panel>
          <PanelHeader title="12 · Custom tags" right={<Tags className="h-3.5 w-3.5 text-zinc-600" />} />
          <div className="p-4">
            <div className="glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              Create a shared tag vocabulary for leads — e.g.{" "}
              <span className="text-zinc-300">“Email not found”</span>,{" "}
              <span className="text-zinc-300">“Price sent”</span>,{" "}
              <span className="text-zinc-300">“VIP”</span>. Tags can be applied on a lead and filtered
              in the pipeline.
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTag()}
                placeholder="New tag name"
                className="flex-1 border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
              />
              <Btn onClick={addTag} disabled={!newTag.trim()}>
                <Plus className="h-3.5 w-3.5" /> Add tag
              </Btn>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {customTags.length === 0 && (
                <span className="font-mono text-[10px] text-zinc-600">No custom tags yet.</span>
              )}
              {customTags.map((t) => {
                const used = usedTags.find((u) => u.tag.toLowerCase() === t.toLowerCase());
                const color = resolveTagColor(t, tagColors);
                return (
                  <div
                    key={t}
                    className="glass-2 px-2.5 py-1.5 font-mono text-[10px]"
                    style={{
                      borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
                      backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span style={{ color }}>{t}</span>
                      {used ? <span className="text-zinc-600">{used.count}</span> : null}
                      <button
                        onClick={() => removeTag(t)}
                        title="Delete tag from the vocabulary"
                        className="cursor-pointer text-zinc-600 hover:text-danger"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    {/* Colour swatches — an override wins; "auto" restores the hash colour. */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {TAG_PALETTE.map((p) => (
                        <button
                          key={p.name}
                          title={p.name}
                          aria-label={`Set ${t} to ${p.name}`}
                          onClick={() => setColor(t, p.hex)}
                          className="h-3 w-3 cursor-pointer rounded-full border transition-transform hover:scale-125"
                          style={{
                            backgroundColor: p.hex,
                            borderColor:
                              tagColors[t]?.toLowerCase() === p.hex ? "#fff" : "transparent",
                          }}
                        />
                      ))}
                      <button
                        onClick={() => setColor(t, null)}
                        title="Reset to the automatic colour"
                        className="cursor-pointer px-1 text-[9px] uppercase tracking-[0.1em] text-zinc-600 hover:text-zinc-300"
                      >
                        auto
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>
      </div>

      {/* Prompt */}
      <Panel className="mt-6">
        <PanelHeader
          title="13 · Personalization prompt"
          right={
            <button
              onClick={() => defaultPrompt && set(K.prompt, defaultPrompt)}
              className="flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Reset to default
            </button>
          }
        />
        <div className="p-4">
          <div className="mb-2 font-mono text-[10px] leading-relaxed text-zinc-600">
            Placeholders:{" "}
            {"{{senderName}} {{name}} {{subs}} {{totalViews}} {{videoCount}} {{description}} {{videos}} {{metrics}}"}.
            The A/B variant instruction is appended automatically after this prompt.
          </div>
          <textarea
            value={form[K.prompt] ?? ""}
            onChange={(e) => set(K.prompt, e.target.value)}
            rows={16}
            className="w-full resize-y border border-white/[0.09] bg-void px-3 py-2.5 font-mono text-[11px] leading-relaxed text-zinc-200"
          />
          <div className="mt-3 flex justify-end">
            <Btn variant="accent" loading={saving} onClick={save}>
              <Save className="h-3.5 w-3.5" /> Save all
            </Btn>
          </div>
        </div>
      </Panel>

      {testing === null && data === null && (
        <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-zinc-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading settings…
        </div>
      )}
    </div>
  );
}
