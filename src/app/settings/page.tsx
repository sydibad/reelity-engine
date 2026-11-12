"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Clapperboard,
  Cpu,
  Loader2,
  Mail,
  Plug,
  RotateCcw,
  Save,
  Sparkles,
  Unplug,
  Zap,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader } from "@/components/ui";

interface SettingsPayload {
  secrets: Record<string, string | null>;
  gmailConnected: boolean;
  gmailEmail: string | null;
  values: Record<string, string>;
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
  hunterKey: "HUNTER_API_KEY",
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
      className="w-full border border-line bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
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

export default function SettingsPage() {
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [redirectUri, setRedirectUri] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/settings");
    const d = await res.json();
    setData(d);
    setDefaultPrompt(d.values[K.prompt] ?? "");
    setForm((f) => ({
      ...f,
      [K.geminiModel]: f[K.geminiModel] ?? d.values[K.geminiModel] ?? "",
      [K.geminiRpm]: f[K.geminiRpm] ?? d.values[K.geminiRpm] ?? "",
      [K.geminiBatch]: f[K.geminiBatch] ?? d.values[K.geminiBatch] ?? "",
      LLM_PROVIDER: f.LLM_PROVIDER ?? d.values.LLM_PROVIDER ?? "gemini",
      LOCAL_LLM_BASE_URL: f.LOCAL_LLM_BASE_URL ?? d.values.LOCAL_LLM_BASE_URL ?? "",
      LOCAL_LLM_MODEL: f.LOCAL_LLM_MODEL ?? d.values.LOCAL_LLM_MODEL ?? "",
      LOCAL_LLM_API_KEY: f.LOCAL_LLM_API_KEY ?? d.values.LOCAL_LLM_API_KEY ?? "",
      [K.trackDomain]: f[K.trackDomain] ?? d.values[K.trackDomain] ?? "",
      [K.trackApiKey]: f[K.trackApiKey] ?? d.values[K.trackApiKey] ?? "",
      [K.openTracking]: f[K.openTracking] ?? d.values[K.openTracking] ?? "",
      [K.clickTracking]: f[K.clickTracking] ?? d.values[K.clickTracking] ?? "",
      [K.hunterKey]: f[K.hunterKey] ?? d.values[K.hunterKey] ?? "",
      [K.senderName]: f[K.senderName] ?? d.values[K.senderName] ?? "",
      [K.sendLimit]: f[K.sendLimit] ?? d.values[K.sendLimit] ?? "",
      [K.prompt]: f[K.prompt] ?? d.values[K.prompt] ?? "",
    }));
  }, []);

  useEffect(() => {
    setRedirectUri(`${window.location.origin}/api/gmail/callback`);
    const params = new URLSearchParams(window.location.search);
    const gmail = params.get("gmail");
    if (gmail === "connected") setFlash("Gmail connected successfully. Drafts and sending are live.");
    if (gmail === "error") setFlash("Gmail connection failed — check client ID/secret and redirect URI.");
    if (gmail === "missing_credentials") setFlash("Save your Gmail client ID and secret first, then connect.");
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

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
        setFlash("Saved. Secrets are stored in your local database, never in the browser bundle.");
        setForm((f) => ({ ...f, [K.yt]: "", [K.gemini]: "", [K.gmailId]: "", [K.gmailSecret]: "" }));
        await load();
      }
    } finally {
      setSaving(false);
      setTimeout(() => setFlash(null), 5000);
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

  const field = (
    label: string,
    key: string,
    opts: { masked?: string | null; secret?: boolean; hint?: string; mono?: boolean } = {}
  ) => (
    <div className="mt-3">
      <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">{label}</div>
      {opts.secret ? (
        <SecretInput value={form[key] ?? ""} masked={opts.masked ?? null} onChange={(v) => set(key, v)} />
      ) : (
        <input
          value={form[key] ?? ""}
          onChange={(e) => set(key, e.target.value)}
          className="w-full border border-line bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
        />
      )}
      {opts.hint && <div className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-600">{opts.hint}</div>}
    </div>
  );

  return (
    <div className="px-6 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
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

      {flash && (
        <div className="animate-fade-up mt-4 border border-line2 bg-panel2 px-4 py-3 font-mono text-[11px] text-zinc-200">
          {flash}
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
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <Clapperboard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                console.cloud.google.com → create project → enable{" "}
                <span className="text-zinc-300">YouTube Data API v3</span> → Credentials → Create API
                key. Optional when Sheet reuse mode is active. Enable it only for 20-video enrichment (median views, cadence, and trend). Default 10,000 units/day; ~4 units per enriched lead.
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
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "gemini", label: "Gemini (cloud)" },
                { id: "local", label: "Local model" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => set("LLM_PROVIDER", p.id)}
                  className={cx(
                    "cursor-pointer border px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
                    (form.LLM_PROVIDER ?? "gemini") === p.id
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-line text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {(form.LLM_PROVIDER ?? "gemini") === "local" ? (
              <>
                <div className="mt-3 flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
                  <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    Any OpenAI-compatible server on your own hardware — no quotas, no rate limits,
                    no per-request cost. Each prospect is sent one at a time so small models follow
                    the rules.
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { label: "LM Studio", url: "http://localhost:1234/v1", model: "llama-3.1-8b-instruct" },
                    { label: "Ollama", url: "http://localhost:11434/v1", model: "mistral" },
                    { label: "koboldcpp", url: "http://localhost:5001/v1", model: "phi-3-mini" },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        set("LOCAL_LLM_BASE_URL", p.url);
                        set("LOCAL_LLM_MODEL", p.model);
                      }}
                      className="cursor-pointer border border-line px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 transition-colors hover:border-accent hover:text-accent"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {field("Server base URL", "LOCAL_LLM_BASE_URL", {
                  hint: "LM Studio 1234 · Ollama 11434 · koboldcpp 5001. If the model runs on another machine, use that machine's LAN IP (e.g. http://192.168.1.42:1234/v1).",
                })}
                {field("Model name", "LOCAL_LLM_MODEL", {
                  hint: 'Must match the server exactly, e.g. "llama-3.1-8b-instruct" or "mistral". Press Test — on failure it lists the names the server actually has.',
                })}
                {field("API key (optional)", "LOCAL_LLM_API_KEY", {
                  hint: "LM Studio may require any non-empty string. Ollama and koboldcpp ignore it.",
                })}
                <div className="mt-3">
                  <Btn onClick={() => test("local")} loading={testing === "local"} disabled={!form.LOCAL_LLM_BASE_URL || !form.LOCAL_LLM_MODEL}>
                    <Zap className="h-3.5 w-3.5" /> Test local model
                  </Btn>
                  <TestResult result={testResults.local ?? null} />
                </div>
                <div className="mt-3 border border-line bg-void px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-600">
                  Recommended: Llama 3.1 8B Instruct or Mistral 7B Instruct. Avoid base
                  (non-instruct) models — they ignore the JSON contract. A 7-8B model needs ~8GB
                  RAM/GPU VRAM.
                </div>
              </>
            ) : (
              <>
                <div className="mt-3 flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    aistudio.google.com → Get API key. Flash models have a free tier. We send structured
                    research — not web browsing — so each email costs a small, predictable amount of
                    tokens.
                  </span>
                </div>
                {field("API key", K.gemini, { secret: true, masked: data?.secrets[K.gemini] })}
                {field("Model", K.geminiModel, {
                  hint: "Press Test below — on failure it lists the exact model names your key supports (e.g. gemini-3-flash vs gemini-2.5-flash).",
                })}
                {field("Leads per request", K.geminiBatch, {
                  hint: "THE rate-limit fix: 8 prospects analyzed per Gemini call → 100 leads ≈ 13 requests instead of 100. Lower to 4-6 if a giant channel brief ever gets truncated.",
                })}
                {field("Requests per minute", K.geminiRpm, {
                  hint: "Free tier ≈ 10/min on flash — 8 is the safe pace. Applies between batched requests. Raise only on a paid API tier.",
                })}
                <div className="mt-3">
                  <Btn onClick={() => test("gemini")} loading={testing === "gemini"} disabled={!data?.secrets[K.gemini] && !form[K.gemini]}>
                    <Zap className="h-3.5 w-3.5" /> Test connection
                  </Btn>
                  <TestResult result={testResults.gemini ?? null} />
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
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                Google Cloud → APIs &amp; Services → enable <span className="text-zinc-300">Gmail API</span>{" "}
                → Credentials → Create OAuth client ID (type: <span className="text-zinc-300">Web application</span>).
                Add this exact authorized redirect URI:
              </span>
            </div>
            <div className="mt-2 select-all border border-line bg-void px-3 py-2 font-mono text-[11px] text-accent">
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
            <div className="mt-2 font-mono text-[10px] leading-relaxed text-zinc-600">
              Save client credentials first, then connect. You&apos;ll approve access once as
              reelity.io@gmail.com; tokens refresh automatically after that.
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
              hint: "Standard Gmail caps at 500/day — but sudden bursts burn sender reputation. Stay at 30–50 while warming up.",
            })}
            <div className="mt-4 border border-warn/30 bg-warn/5 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-warn/80">
              Gmail recommends consistent sending volume. The send stage hard-stops at this limit and
              keeps the rest queued for tomorrow.
            </div>
          </div>
        </Panel>

        {/* Tracking */}
        <Panel>
          <PanelHeader title="05 · Outcome tracking (Cloudflare)" />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                Deploy the Cloudflare Worker from the <span className="text-zinc-300">worker/</span> directory. It serves a 1x1 tracking pixel and link redirector
                that works even when your PC is off. Events are synced into your local database every minute.
              </span>
            </div>
            {field("Tracking domain", K.trackDomain, {
              hint: "The URL of your deployed Cloudflare Worker, e.g. https://track.yourdomain.com or https://reelity-tracker.yourname.workers.dev",
            })}
            {field("Tracking API key", K.trackApiKey, {
              hint: "The Bearer token you set as a Cloudflare secret. Used to pull events into your local database.",
            })}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between border border-line bg-panel2 px-3 py-2.5">
                <div>
                  <div className="text-[12px] font-medium text-zinc-200">Open tracking</div>
                  <div className="mt-0.5 font-mono text-[9px] text-zinc-600">1x1 pixel in HTML part</div>
                </div>
                <input
                  type="checkbox"
                  checked={form[K.openTracking] === "true"}
                  onChange={(e) => set(K.openTracking, e.target.checked ? "true" : "false")}
                  className="h-4 w-4 cursor-pointer accent-[var(--color-accent)]"
                />
              </div>
              <div className="flex items-center justify-between border border-line bg-panel2 px-3 py-2.5">
                <div>
                  <div className="text-[12px] font-medium text-zinc-200">Click tracking</div>
                  <div className="mt-0.5 font-mono text-[9px] text-zinc-600">wraps links via Worker</div>
                </div>
                <input
                  type="checkbox"
                  checked={form[K.clickTracking] === "true"}
                  onChange={(e) => set(K.clickTracking, e.target.checked ? "true" : "false")}
                  className="h-4 w-4 cursor-pointer accent-[var(--color-accent)]"
                />
              </div>
            </div>
            <div className="mt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
              When open tracking is on, the email is sent as multipart/alternative (plain text + HTML).
              The pixel is in the HTML part only. Plain text remains clean. Reply and bounce tracking work independently of these toggles.
            </div>
          </div>
        </Panel>

        {/* Email enrichment */}
        <Panel>
          <PanelHeader title="06 · Email enrichment (optional)" />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                Hunter.io API key for automatic email lookups on the <span className="text-zinc-300">email_required</span> queue.
                Saves you from manual CAPTCHA lookups. Free tier: 25 lookups/month. Leave blank to skip.
              </span>
            </div>
            {field("Hunter.io API key", K.hunterKey, {
              hint: "hunter.io → API → Your API key. Optional. Leads without emails are looked up automatically before flagging for manual entry.",
            })}
          </div>
        </Panel>
      </div>

      {/* Prompt */}
      <Panel className="mt-6">
        <PanelHeader
          title="07 · Personalization prompt"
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
            Placeholders: {"{{senderName}} {{name}} {{subs}} {{totalViews}} {{videoCount}} {{description}} {{videos}} {{metrics}}"}.
            The model only sees this structured research — it never browses the web, so it cannot invent facts.
          </div>
          <textarea
            value={form[K.prompt] ?? ""}
            onChange={(e) => set(K.prompt, e.target.value)}
            rows={16}
            className="w-full resize-y border border-line bg-void px-3 py-2.5 font-mono text-[11px] leading-relaxed text-zinc-200"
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
