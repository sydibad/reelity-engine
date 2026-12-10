// Unified personalization engine.
//
// Two backends, one interface:
//   • "gemini" — Google's API. Metered, so requests are batched and paced.
//   • "local"  — any OpenAI-compatible server on your own hardware:
//                  LM Studio   http://localhost:1234/v1
//                  Ollama      http://localhost:11434/v1
//                  koboldcpp   http://localhost:5001/v1
//                No quotas, no rate limits, no per-request cost. Self-hosted models
//                are smaller, so each prospect is sent on its own and JSON is
//                parsed defensively rather than schema-enforced.

import {
  analyzeBatch,
  analyzeProspect,
  classifyPodcastRoutes as classifyPodcastRoutesGemini,
  listGeminiModels,
  normalizeAnalysis,
  type GeminiAnalysis,
  type PodcastRouteBrief,
  type PodcastRouteDecision,
} from "./gemini";
import { DEFAULT_GEMINI_MODEL, getSetting, SETTING_KEYS } from "./settings";

export type LLMProvider = "gemini" | "local";

export interface LLMConfig {
  provider: LLMProvider;
  geminiApiKey: string | null;
  geminiModel: string;
  localBaseUrl: string;
  localModel: string;
  localApiKey: string | null;
}

/** Accepts "localhost:1234", "http://192.168.1.42:1234", ".../v1" etc. */
export function normalizeBaseUrl(raw: string): string {
  let s = (raw ?? "").trim().replace(/\/+$/, "");
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = `http://${s}`;
  if (!/\/v\d+$/i.test(s)) s = `${s}/v1`;
  return s;
}

export async function getLLMConfig(): Promise<LLMConfig> {
  const [provider, geminiApiKey, geminiModel, baseUrl, model, apiKey] =
    await Promise.all([
      getSetting(SETTING_KEYS.llmProvider),
      getSetting(SETTING_KEYS.geminiApiKey),
      getSetting(SETTING_KEYS.geminiModel),
      getSetting(SETTING_KEYS.localLlmBaseUrl),
      getSetting(SETTING_KEYS.localLlmModel),
      getSetting(SETTING_KEYS.localLlmApiKey),
    ]);
  return {
    provider: provider === "local" ? "local" : "gemini",
    geminiApiKey,
    geminiModel: geminiModel || DEFAULT_GEMINI_MODEL,
    localBaseUrl: normalizeBaseUrl(baseUrl ?? ""),
    localModel: (model ?? "").trim(),
    localApiKey: apiKey,
  };
}

// --------------------------------------------------------------------------
// Local (OpenAI-compatible) backend
// --------------------------------------------------------------------------

const LOCAL_TIMEOUT_MS = 120_000;

// System prompt for local models. Unlike the Gemini path, local models should
// NEVER be given the option to disqualify — the leads were pre-qualified by the
// scraper. Giving a small model a "say no" escape hatch causes a cascade:
// it says no once, then pattern-matches its own refusal on subsequent calls
// if any conversation history leaks (some Ollama clients maintain sessions).
const LOCAL_SYSTEM =
  "You are Reelity's outbound personalization engine. Your job is to find ONE specific " +
  "growth opportunity for this YouTube creator and write a cold email. " +
  "ALWAYS write the email. NEVER skip. NEVER refuse. These leads are already qualified. " +
  "You always answer with a single valid JSON object and absolutely no other text, no markdown, no code fences. " +
  'Shape: {"qualified": true, "opportunity": "string", "reason": "string", "subject": "string", "email": "string"}. ' +
  "qualified is ALWAYS true.";

const LOCAL_ROUTING_SYSTEM =
  "You classify whether a YouTube channel itself produces or hosts a recurring audio/video podcast show. " +
  "A guest appearance, one podcast mention, a generic interview series, an episode word, or a search query is not enough. " +
  "When first-party evidence is unclear, choose podcast=false. Output only JSON with podcast (boolean), confidence (0-1), and reason (short evidence).";

/** Small local models wrap JSON in prose or fences — recover rather than fail. */
export function extractJsonObject(text: string): unknown | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : text).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

function describeLocalError(e: unknown, cfg: LLMConfig): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/aborted|timed? out|timeout/i.test(msg)) {
    return `The self-hosted model took longer than ${Math.round(
      LOCAL_TIMEOUT_MS / 1000
    )}s. Use a smaller model (7-8B), reduce context, or enable GPU offload.`;
  }
  if (/ECONNREFUSED|fetch failed|network/i.test(msg)) {
    return `Could not reach the model server at ${cfg.localBaseUrl}. Start LM Studio's server / Ollama first. If the model runs on another machine, use that machine's LAN IP instead of localhost.`;
  }
  return msg;
}

async function localChat(cfg: LLMConfig, prompt: string): Promise<string> {
  if (!cfg.localBaseUrl) throw new Error("Self-hosted model base URL is not configured.");
  if (!cfg.localModel) throw new Error("Self-hosted model name is not configured.");

  // Small models (7-8B) forget system prompts if the user prompt is long.
  // Reinforcing the exact JSON schema AND "always write the email" at the very
  // end of the user prompt drastically increases compliance.
  const reinforcedPrompt =
    prompt +
    "\n\nCRITICAL RULES:" +
    '\n1. Output ONLY a valid JSON object with these exact keys: "qualified", "opportunity", "reason", "subject", "email".' +
    "\n2. qualified MUST be true. This lead is already pre-qualified." +
    "\n3. The email field MUST contain a complete cold email body (3 short paragraphs, under 110 words)." +
    "\n4. Do NOT return an empty email. Do NOT skip this lead.";

  // CRITICAL: Build a completely fresh messages array for EVERY lead.
  // Never reuse, never append assistant responses, never share across calls.
  // Some Ollama/LM Studio versions maintain session context between API calls
  // unless the messages array is explicitly clean.
  const messages = [
    { role: "system" as const, content: LOCAL_SYSTEM },
    { role: "user" as const, content: reinforcedPrompt },
  ];

  // Debug assertion: if this ever logs >2, there is a conversation leak.
  if (messages.length !== 2) {
    console.error(`[reelity] BUG: messages array has ${messages.length} entries, expected 2`);
  }

  const base = {
    model: cfg.localModel,
    messages,
    temperature: 0.7,
    max_tokens: 2048,
    stream: false,
    // Ollama-specific: prevent the server from caching context across requests.
    // Without this, Ollama may internally maintain a "session" and inject prior
    // assistant responses even though we didn't send them.
    keep_alive: 0,
  };

  let lastError = "Self-hosted model request failed";
  // Attempt 1 asks for JSON mode (LM Studio + Ollama support it). Attempt 2
  // retries without it — koboldcpp and older servers reject the field.
  for (let attempt = 0; attempt < 2; attempt++) {
    const body =
      attempt === 0 ? { ...base, response_format: { type: "json_object" } } : base;
    let res: Response;
    try {
      res = await fetch(`${cfg.localBaseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(cfg.localApiKey ? { Authorization: `Bearer ${cfg.localApiKey}` } : {}),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(LOCAL_TIMEOUT_MS),
      });
    } catch (e) {
      lastError = describeLocalError(e, cfg);
      continue;
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 404) {
        const available = await listLocalModels(cfg);
        throw new Error(
          `Model "${cfg.localModel}" was not found on the server.` +
            (available.length
              ? ` Available: ${available.slice(0, 10).join(", ")}`
              : " Check the exact model name in LM Studio / Ollama.")
        );
      }
      if (res.status === 400 && /response_format/i.test(text) && attempt === 0) {
        continue; // retry without JSON mode
      }
      lastError = `Model server returned HTTP ${res.status}: ${text.slice(0, 180)}`;
      continue;
    }

    const data = await res.json().catch(() => null);
    const content: unknown = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      lastError = "Self-hosted model returned an empty response";
      continue;
    }
    return content;
  }
  throw new Error(lastError);
}

/** Best-effort model listing for friendlier errors and the Test button. */
export async function listLocalModels(cfg: LLMConfig): Promise<string[]> {
  try {
    const res = await fetch(`${cfg.localBaseUrl}/models`, {
      headers: cfg.localApiKey
        ? { Authorization: `Bearer ${cfg.localApiKey}` }
        : undefined,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    const rows: Array<{ id?: string }> = data?.data ?? data?.models ?? [];
    return rows.map((r) => String(r.id ?? "")).filter(Boolean);
  } catch {
    return [];
  }
}

// --------------------------------------------------------------------------
// Public API used by the pipeline
// --------------------------------------------------------------------------

export async function analyzeOne(cfg: LLMConfig, prompt: string): Promise<GeminiAnalysis> {
  if (cfg.provider === "local") {
    const text = await localChat(cfg, prompt);
    const parsed = extractJsonObject(text);
    if (!parsed) {
      throw new Error(
        "Self-hosted model returned malformed JSON — try an instruct-tuned model (Llama 3.1 8B Instruct, Mistral 7B Instruct) or lower the temperature."
      );
    }
    const result = normalizeAnalysis(parsed);
    // Self-hosted models are told "qualified is ALWAYS true". If a small model still
    // outputs false, override it — these leads are pre-qualified by the scraper.
    // The model's job is finding the angle and writing the email, not gatekeeping.
    result.qualified = true;
    return result;
  }
  if (!cfg.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not configured — add it in Connections.");
  }
  return analyzeProspect({ apiKey: cfg.geminiApiKey, model: cfg.geminiModel, prompt });
}

/** Cloud path batches several prospects per request; local path is one-by-one. */
export async function analyzeMany(
  cfg: LLMConfig,
  prompts: string[],
  leadNames?: string[]
): Promise<GeminiAnalysis[]> {
  if (cfg.provider === "local") {
    const out: GeminiAnalysis[] = [];
    for (const p of prompts) out.push(await analyzeOne(cfg, p));
    return out;
  }
  if (!cfg.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not configured — add it in Connections.");
  }
  return prompts.length === 1
    ? [await analyzeProspect({ apiKey: cfg.geminiApiKey, model: cfg.geminiModel, prompt: prompts[0] })]
    : analyzeBatch({ apiKey: cfg.geminiApiKey, model: cfg.geminiModel, prompts, leadNames });
}

/** AI routing for podcast-vs-standard classification; Gemini processes a batch in one request. */
export async function classifyPodcastRoutes(
  cfg: LLMConfig,
  briefs: PodcastRouteBrief[],
  localGapMs = 600
): Promise<PodcastRouteDecision[]> {
  if (cfg.provider === "gemini") {
    if (!cfg.geminiApiKey) throw new Error("GEMINI_API_KEY is not configured — add it in Connections.");
    return classifyPodcastRoutesGemini({ apiKey: cfg.geminiApiKey, model: cfg.geminiModel, briefs });
  }

  if (!cfg.localBaseUrl || !cfg.localModel) throw new Error("Self-hosted model is not configured.");
  const decisions: PodcastRouteDecision[] = [];
  for (let index = 0; index < briefs.length; index++) {
    if (index > 0 && localGapMs > 0) await new Promise((resolve) => setTimeout(resolve, localGapMs));
    const brief = briefs[index];
    const prompt = `Classify this YouTube channel. Only return podcast=true if the channel itself owns, hosts, or produces a recurring audio/video podcast show. An interview series alone is not sufficient unless evidence identifies it as a podcast. A one-time guest appearance, a title containing the word episode, or search-query intent is not sufficient. If uncertain, choose false.\n${JSON.stringify({
      channelName: brief.channelName,
      channelDescription: brief.description.slice(0, 2500),
      qualifyingVideo: brief.sourceVideoTitle,
      recentVideoTitles: brief.recentTitles.slice(0, 20),
    })}\nOutput only JSON: {"podcast": boolean, "confidence": number from 0 to 1, "reason": "brief evidence"}.`;
    let response: Response | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      response = await fetch(`${cfg.localBaseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(cfg.localApiKey ? { Authorization: `Bearer ${cfg.localApiKey}` } : {}),
        },
        body: JSON.stringify({
          model: cfg.localModel,
          messages: [
            { role: "system", content: LOCAL_ROUTING_SYSTEM },
            { role: "user", content: prompt },
          ],
          temperature: 0.1,
          max_tokens: 256,
          stream: false,
          keep_alive: 0,
          ...(attempt === 0 ? { response_format: { type: "json_object" } } : {}),
        }),
        signal: AbortSignal.timeout(LOCAL_TIMEOUT_MS),
      });
      if (!(attempt === 0 && response.status === 400)) break;
    }
    if (!response?.ok) throw new Error(`Self-hosted routing classifier returned HTTP ${response?.status ?? "no response"}`);
    const body = await response.json().catch(() => null);
    const text = body?.choices?.[0]?.message?.content;
    const raw = typeof text === "string" ? extractJsonObject(text) as Record<string, unknown> | null : null;
    if (!raw || typeof raw.podcast !== "boolean") throw new Error("Self-hosted routing classifier returned invalid JSON");
    const confidence = Number(raw.confidence);
    const normalizedConfidence = Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0;
    const reason = String(raw.reason ?? "Unclear podcast evidence; using standard routing.").slice(0, 260);
    const acceptedAsPodcast = raw.podcast && normalizedConfidence >= 0.85;
    decisions.push({
      podcast: acceptedAsPodcast,
      confidence: normalizedConfidence,
      reason: raw.podcast && !acceptedAsPodcast
        ? `Model confidence ${Math.round(normalizedConfidence * 100)}% was below the 85% podcast threshold; standard routing selected. ${reason}`.slice(0, 300)
        : reason,
    });
  }
  return decisions;
}

/** Verifies the local server is reachable and can actually generate JSON. */
export async function testLocalLLM(cfg: LLMConfig): Promise<string> {
  const available = await listLocalModels(cfg);
  const out = await analyzeOne(
    cfg,
    'Reply with JSON only: {"qualified": true, "opportunity": "ok", "reason": "ok", "subject": "ok", "email": "ok"}'
  );
  const modelNote = available.length ? ` ${available.length} model(s) visible.` : "";
  return `Connected to ${cfg.localBaseUrl} — "${cfg.localModel}" generated valid JSON.${modelNote}`;
}

export { listGeminiModels };
