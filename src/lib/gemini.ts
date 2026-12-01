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
  /**
   * Batch only: the brief number this object claims to describe. The model is
   * required to echo it, which is what lets us PROVE object i belongs to brief
   * i instead of trusting array order (the old length-only check could not
   * detect a shuffled response, and silently wrote one lead's email to another).
   */
  leadRef?: number;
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
    leadRef: {
      type: "INTEGER",
      description:
        "the number n of the BRIEF this object was written for (1-based). Must match the brief the email describes.",
    },
  },
  required: ["qualified", "opportunity", "reason", "subject", "email", "leadRef"],
  propertyOrdering: ["leadRef", "qualified", "opportunity", "reason", "subject", "email"],
};

const ARRAY_SCHEMA = { type: "ARRAY", items: OBJECT_SCHEMA };

export interface PodcastRouteBrief {
  channelName: string;
  description: string;
  sourceVideoTitle: string;
  recentTitles: string[];
}

export interface PodcastRouteDecision {
  podcast: boolean;
  confidence: number;
  reason: string;
}

const ROUTE_OBJECT_SCHEMA = {
  type: "OBJECT",
  properties: {
    leadRef: { type: "INTEGER", description: "1-based brief number this classification belongs to" },
    podcast: { type: "BOOLEAN", description: "true only if this channel itself produces or hosts a recurring podcast show" },
    confidence: { type: "NUMBER", description: "confidence from 0 to 1; use less than 0.85 when evidence is ambiguous" },
    reason: { type: "STRING", description: "short evidence-based explanation; identify direct ownership evidence" },
  },
  required: ["leadRef", "podcast", "confidence", "reason"],
  propertyOrdering: ["leadRef", "podcast", "confidence", "reason"],
};
const ROUTE_ARRAY_SCHEMA = { type: "ARRAY", items: ROUTE_OBJECT_SCHEMA };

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

/** Overridable for local testing, mirroring the other API hosts in this repo. */
const GEMINI_BASE = (process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");

async function geminiRequest(params: {
  apiKey: string;
  model: string;
  prompt: string;
  schema: object;
  maxOutputTokens: number;
}): Promise<string> {
  const { apiKey, model, prompt, schema, maxOutputTokens } = params;
  const url = `${GEMINI_BASE}/models/${encodeURIComponent(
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

  const refRaw = p?.leadRef ?? p?.lead_ref ?? p?.brief;
  const leadRef =
    refRaw === undefined || refRaw === null || refRaw === "" ? undefined : Number(refRaw);

  return {
    qualified,
    opportunity: String(p?.opportunity ?? p?.growth_opportunity ?? "").trim(),
    reason: String(p?.reason ?? p?.evidence ?? "").trim(),
    subject,
    email,
    ...(Number.isFinite(leadRef) ? { leadRef: leadRef as number } : {}),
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
  /**
   * The channel each brief describes, in brief order. Optional, but strongly
   * recommended: it enables a content-level check that catches a model which
   * echoes the correct leadRef yet writes another lead's details into the
   * email. That is the contamination users actually saw.
   */
  leadNames?: string[];
}): Promise<GeminiAnalysis[]> {
  const { prompts } = params;
  const envelope =
    `You will receive ${prompts.length} prospect briefs, delimited by "=== BRIEF n ===".\n` +
    `Process each brief COMPLETELY INDEPENDENTLY, applying the instructions inside that brief only to that brief's data.\n` +
    `Return a JSON array with EXACTLY ${prompts.length} objects, in the same order as the briefs (brief 1 → element 1).\n` +
    `Each object: {"leadRef": integer, "qualified": boolean, "opportunity": string, "reason": string, "subject": string, "email": string}.\n` +
    `leadRef MUST be the number n of the brief that object was written for. This is how the caller verifies alignment.\n` +
    `Never merge briefs. Never skip a brief. Never add commentary. Never reuse one brief's details in another brief's email.\n\n`;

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

  const analyses = parsed.map(normalizeAnalysis);

  // ---- ALIGNMENT VERIFICATION (v1.5) ------------------------------------
  //
  // A matching array length proves nothing about ORDER. When the model returns
  // brief 3's email in slot 1, the old code accepted it and wrote that email
  // onto the wrong lead — which is exactly the cross-lead contamination users
  // saw. leadRef lets us detect it instead of shipping it.
  //
  // If every object carries a usable leadRef we sort by it and verify the set
  // is exactly 1..N — a complete, duplicate-free permutation. If the model
  // omits leadRef entirely we cannot verify, so we refuse the batch and let
  // the caller fall back to one-lead-per-request (which cannot misalign).
  const refs = analyses.map((a) => a.leadRef);
  const allRefsPresent = refs.every((r) => typeof r === "number" && Number.isInteger(r));

  if (!allRefsPresent) {
    throw new Error(
      "Gemini batch returned no leadRef — alignment cannot be verified, so the batch was rejected " +
        "rather than risk writing one lead's email onto another."
    );
  }

  const expected = Array.from({ length: prompts.length }, (_, i) => i + 1);
  const seen = [...(refs as number[])].sort((a, b) => a - b);
  const isPermutation =
    seen.length === expected.length && seen.every((r, i) => r === expected[i]);

  if (!isPermutation) {
    throw new Error(
      `Gemini batch leadRef set was [${seen.join(", ")}], expected [${expected.join(
        ", "
      )}] — briefs were merged, duplicated or skipped, so the batch was rejected.`
    );
  }

  // Correctly labelled but possibly out of order → trust the label, not the slot.
  const aligned = analyses
    .slice()
    .sort((a, b) => (a.leadRef as number) - (b.leadRef as number));

  // ---- CONTENT-LEVEL CROSS-CONTAMINATION CHECK --------------------------
  //
  // leadRef guards ORDER, but a model can still return a correctly-numbered
  // object whose body was written from a neighbouring brief. Each channel name
  // is distinct, so if brief i's copy mentions brief j's channel, the copy is
  // contaminated. Refuse the whole batch; the caller then regenerates one lead
  // per request, where mixing briefs is structurally impossible.
  const names = (params.leadNames ?? []).map((n) => (n ?? "").toLowerCase().replace(/\s+/g, " ").trim());
  if (names.length === aligned.length) {
    for (let i = 0; i < aligned.length; i++) {
      const own = names[i];
      if (!own || own.length < 4) continue;
      const haystack = [aligned[i].subject, aligned[i].email, aligned[i].opportunity, aligned[i].reason]
        .join(" ")
        .toLowerCase();

      for (let j = 0; j < names.length; j++) {
        if (j === i) continue;
        const other = names[j];
        // Only distinctive, non-overlapping names can prove contamination.
        if (!other || other.length < 5 || other === own || own.includes(other)) continue;
        if (haystack.includes(other)) {
          throw new Error(
            `Gemini batch contamination: the email written for "${params.leadNames?.[i]}" ` +
              `contains details belonging to "${params.leadNames?.[j]}". Batch rejected.`
          );
        }
      }
    }
  }

  return aligned;
}

/**
 * Classifies who owns the channel's content format before choosing the outreach
 * offer. The search query is intentionally excluded: search intent is not proof
 * that a result channel is itself a podcast.
 */
export async function classifyPodcastRoutes(params: {
  apiKey: string;
  model: string;
  briefs: PodcastRouteBrief[];
}): Promise<PodcastRouteDecision[]> {
  if (params.briefs.length === 0) return [];
  const envelope =
    `Classify each of ${params.briefs.length} YouTube channels independently. Return exactly one JSON array item per brief, in order.\n` +
    `A podcast channel means the channel itself owns, hosts, or produces a recurring audio/video podcast show. An interview series alone is not enough unless the evidence identifies it as a podcast.\n` +
    `Do NOT classify a channel as a podcast merely because it appeared in a podcast-related search, its owner was a guest elsewhere, one video mentions a podcast, or titles contain generic words like episode, interview, guest, conversation, or a number.\n` +
    `Use the channel name, description, and repeated recent-title patterns as evidence of who produces the show. If the evidence is mixed or uncertain, set podcast=false and confidence below 0.85.\n` +
    `Each object must contain leadRef (1-based brief number), podcast (boolean), confidence (0 to 1), and reason (brief evidence-based explanation). Never merge briefs.\n\n`;
  const fullPrompt = envelope + params.briefs.map((brief, i) =>
    `=== BRIEF ${i + 1} ===\n${JSON.stringify({
      channelName: brief.channelName,
      channelDescription: brief.description.slice(0, 2500),
      qualifyingVideo: brief.sourceVideoTitle,
      recentVideoTitles: brief.recentTitles.slice(0, 20),
    })}`
  ).join("\n\n");
  const text = await geminiRequest({
    apiKey: params.apiKey,
    model: params.model,
    prompt: fullPrompt,
    schema: ROUTE_ARRAY_SCHEMA,
    maxOutputTokens: Math.max(1024, params.briefs.length * 220),
  });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini routing classifier returned malformed JSON");
  }
  if (!Array.isArray(parsed) || parsed.length !== params.briefs.length) {
    throw new Error(`Gemini routing classifier returned ${Array.isArray(parsed) ? parsed.length : "a non-array"} results for ${params.briefs.length} leads`);
  }
  const byRef = new Map<number, PodcastRouteDecision>();
  for (const item of parsed) {
    const ref = Number(item?.leadRef);
    if (!Number.isInteger(ref) || ref < 1 || ref > params.briefs.length || byRef.has(ref) || typeof item?.podcast !== "boolean") {
      throw new Error("Gemini routing classifier returned invalid or duplicate lead references");
    }
    const confidence = Number(item.confidence);
    const normalizedConfidence = Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0;
    const reason = String(item.reason ?? "No clear first-party podcast evidence; using standard routing.").slice(0, 260);
    const acceptedAsPodcast = item.podcast === true && normalizedConfidence >= 0.85;
    byRef.set(ref, {
      podcast: acceptedAsPodcast,
      confidence: normalizedConfidence,
      reason: item.podcast === true && !acceptedAsPodcast
        ? `Model confidence ${Math.round(normalizedConfidence * 100)}% was below the 85% podcast threshold; standard routing selected. ${reason}`.slice(0, 300)
        : reason,
    });
  }
  if (byRef.size !== params.briefs.length) throw new Error("Gemini routing classifier omitted one or more leads");
  return Array.from({ length: params.briefs.length }, (_, i) => byRef.get(i + 1)!);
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