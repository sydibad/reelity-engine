// Gemini API — REST with structured JSON output (responseSchema).
//
// Throughput design: prospects are analyzed in BATCHES (default ~8 per
// request). One request per lead burns straight through free-tier
// requests-per-minute / requests-per-day ceilings; batching cuts request
// count ~8x — 100 leads becomes ~13 requests — which fits comfortably under
// even the strictest free-tier limits.
//
// We feed Gemini the structured research we already collected; it never
// browses the web, keeping it fast, cheap, and deterministic.

export interface GeminiAnalysis {
  qualified: boolean;
  opportunity: string;
  reason: string;
  subject: string;
  email: string;
}

const OBJECT_SCHEMA = {
  type: "OBJECT",
  properties: {
    qualified: {
      type: "BOOLEAN",
      description: "ALWAYS true. This lead is already pre-qualified.",
    },
    opportunity: {
      type: "STRING",
      description: "the single strongest, specific growth opportunity visible in the data (1-2 sentences)",
    },
    reason: {
      type: "STRING",
      description: "the concrete evidence from the data behind the opportunity (1-2 sentences)",
    },
    subject: {
      type: "STRING",
      description: "short, specific subject line with no clickbait",
    },
    email: {
      type: "STRING",
      description: "the cold email body, plain text, under 110 words",
    },
  },
  required: ["qualified", "opportunity", "reason", "subject", "email"],
  propertyOrdering: ["qualified", "opportunity", "reason", "subject", "email"],
};

const ARRAY_SCHEMA = { type: "ARRAY", items: OBJECT_SCHEMA };

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Google tells us exactly how long to wait — parse it from the 429 body. */
function extractRetryDelayMs(text: string): number | null {
  try {
    const data = JSON.parse(text);
    for (const d of data?.error?.details ?? []) {
      const s = d?.retryDelay;
      if (typeof s === "string") {
        const m = s.match(/([\d.]+)s/);
        if (m) return Math.max(1000, Math.round(parseFloat(m[1]) * 1000));
      }
    }
  } catch {
    /* not JSON */
  }
  const m = text.match(/retry in ([\d.]+)s/i);
  if (m) return Math.max(1000, Math.round(parseFloat(m[1]) * 1000));
  return null;
}

async function geminiRequest(params: {
  apiKey: string;
  model: string;
  prompt: string;
  schema: object;
  maxOutputTokens: number;
}): Promise<string> {
  const { apiKey, model, prompt, schema, maxOutputTokens } = params;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.75,
      maxOutputTokens,
    },
  };

  let lastError = "Unknown Gemini error";
  let overrideDelay: number | null = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    if (overrideDelay !== null) {
      await sleep(overrideDelay);
      overrideDelay = null;
    } else if (attempt > 0) {
      await sleep(1500 * attempt + Math.floor(Math.random() * 800));
    }

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      lastError = "Network error reaching Gemini";
      continue;
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 429 || res.status === 503) {
        lastError = "Gemini rate limit — will retry on the next run";
        // Honor Google's own "come back in Ns"; otherwise escalate with jitter.
        overrideDelay =
          extractRetryDelayMs(text) ??
          Math.min(60_000, 5000 + 6000 * attempt * attempt) +
            Math.floor(Math.random() * 1500);
        continue;
      }
      if (res.status === 404) {
        throw new Error(
          `Model "${model}" was not found for this API key. Use the Test button in Connections — it lists the exact model names your key supports.`
        );
      }
      if (res.status === 400 || res.status === 403) {
        throw new Error(
          "Gemini rejected the request — check GEMINI_API_KEY and the model name in Settings."
        );
      }
      lastError = `Gemini HTTP ${res.status}: ${text.slice(0, 160)}`;
      continue;
    }

    const data = await res.json().catch(() => null);
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      const blockReason = data?.promptFeedback?.blockReason;
      lastError = blockReason
        ? `Gemini blocked the response (${blockReason})`
        : "Gemini returned an empty response";
      continue;
    }
    return text;
  }
  throw new Error(lastError);
}

export function normalizeAnalysis(raw: unknown): GeminiAnalysis {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = raw as any;
  
  // The system no longer allows the AI to gatekeep. The scraper pre-qualified
  // the leads. We completely ignore the AI's "qualified" boolean and force it true.
  const qualified = true;
  
  // Small local models frequently hallucinate the JSON keys. They might
  // output "body" or "message" instead of "email", or "title" instead of "subject".
  const emailStr = p?.email ?? p?.body ?? p?.message ?? p?.email_body ?? p?.email_copy ?? p?.text ?? "";
  const subjectStr = p?.subject ?? p?.title ?? p?.subject_line ?? "";

  const email = String(emailStr).trim();
  const subject = String(subjectStr).trim();

  if (!email) {
    throw new Error("Model failed to generate the email body. It returned an empty string.");
  }

  return {
    qualified,
    opportunity: String(p?.opportunity ?? p?.growth_opportunity ?? "").trim(),
    reason: String(p?.reason ?? p?.evidence ?? "").trim(),
    subject,
    email,
  };
}

export async function analyzeProspect(params: {
  apiKey: string;
  model: string;
  prompt: string;
}): Promise<GeminiAnalysis> {
  const text = await geminiRequest({
    ...params,
    schema: OBJECT_SCHEMA,
    maxOutputTokens: 2048,
  });
  try {
    return normalizeAnalysis(JSON.parse(text));
  } catch {
    throw new Error("Gemini returned malformed JSON");
  }
}

/**
 * Analyzes several prospects in ONE request. Returns analyses in input order;
 * throws if the array is malformed or misaligned, so callers can fall back to
 * per-lead requests for that chunk.
 */
export async function analyzeBatch(params: {
  apiKey: string;
  model: string;
  prompts: string[];
}): Promise<GeminiAnalysis[]> {
  const { prompts } = params;
  const envelope =
    `You will receive ${prompts.length} prospect briefs, delimited by "=== BRIEF n ===".\n` +
    `Process each brief COMPLETELY INDEPENDENTLY, applying the instructions inside that brief only to that brief's data.\n` +
    `Return a JSON array with EXACTLY ${prompts.length} objects, in the same order as the briefs (brief 1 → element 1).\n` +
    `Each object: {"qualified": boolean, "opportunity": string, "reason": string, "subject": string, "email": string}.\n` +
    `Never merge briefs. Never skip a brief. Never add commentary.\n\n`;

  const full =
    envelope +
    prompts.map((p, i) => `=== BRIEF ${i + 1} ===\n${p}`).join("\n\n");

  const text = await geminiRequest({
    apiKey: params.apiKey,
    model: params.model,
    prompt: full,
    schema: ARRAY_SCHEMA,
    maxOutputTokens: 16384,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini batch returned malformed JSON");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Gemini batch did not return an array");
  }
  if (parsed.length !== prompts.length) {
    throw new Error(
      `Gemini batch alignment mismatch (expected ${prompts.length}, got ${parsed.length})`
    );
  }
  return parsed.map(normalizeAnalysis);
}

/** Which generateContent-capable models does this key actually have? */
export async function listGeminiModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}&pageSize=100`
    );
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    const models: Array<{ name?: string; supportedGenerationMethods?: string[] }> =
      data?.models ?? [];
    return models
      .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m) => (m.name ?? "").replace(/^models\//, ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function testGemini(apiKey: string, model: string): Promise<string> {
  try {
    const out = await analyzeProspect({
      apiKey,
      model,
      prompt: `Respond with JSON: qualified=true, opportunity="ok", reason="ok", subject="ok", email="ok".`,
    });
    return out.qualified
      ? "Connected — structured output works."
      : "Connected (unexpected payload).";
  } catch (e) {
    const available = await listGeminiModels(apiKey);
    const suffix = available.length
      ? ` Models available to this key: ${available.slice(0, 12).join(", ")}${
          available.length > 12 ? "…" : ""
        }`
      : "";
    const msg = e instanceof Error ? e.message : "Test failed";
    throw new Error(msg + suffix);
  }
}