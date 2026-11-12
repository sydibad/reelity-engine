"use client";

import { use, useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";

/**
 * Public unsubscribe landing page used by the email footer link.
 * Confirms with one click instead of unsubscribing silently on GET, so mail
 * scanner prefetching can never opt someone out by accident.
 */
export default function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Unsubscribe · Reelity";
  }, []);

  const confirm = async () => {
    setState("working");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "This link is no longer valid.");
        return;
      }
      setState("done");
      setMessage(data.email ?? "");
    } catch {
      setState("error");
      setMessage("Network error — please try again.");
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="w-full max-w-md border border-line bg-panel p-8">
        <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
          REELITY / EMAIL PREFERENCES
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-white">Unsubscribe</h1>

        {state === "done" ? (
          <div className="mt-5 flex items-start gap-3 border border-signal/40 bg-signal/5 px-4 py-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
            <div className="font-mono text-[11px] leading-relaxed text-signal">
              You are unsubscribed{message ? ` (${message})` : ""}. You will not receive any further
              emails from us.
            </div>
          </div>
        ) : (
          <>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-zinc-400">
              Click the button below and we will remove you from all future emails. No questions
              asked, and no need to reply.
            </p>
            {state === "error" && (
              <div className="mt-4 flex items-start gap-2 border border-danger/40 bg-danger/5 px-3 py-2 font-mono text-[10px] text-danger">
                <CircleAlert className="mt-0.5 h-3 w-3 shrink-0" />
                {message}
              </div>
            )}
            <button
              onClick={confirm}
              disabled={state === "working"}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#ff6040] disabled:opacity-60"
            >
              {state === "working" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Unsubscribe me
            </button>
          </>
        )}
      </div>
    </div>
  );
}
