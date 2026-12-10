"use client";

import { useEffect, useRef, useState } from "react";
import type { ActivityItem } from "@/lib/constants";
import { POLL_MS } from "@/lib/constants";

const LEVEL_COLOR: Record<string, string> = {
  info: "#8b929b",
  success: "#a3e635",
  warn: "#fbbf24",
  error: "#f87171",
};

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour12: false });
}

export function ActivityFeed({
  height = "h-[380px]",
  className = "",
}: {
  height?: string;
  className?: string;
}) {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const lastIdRef = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;

    const initial = async () => {
      try {
        const res = await fetch("/api/activity");
        const data = await res.json();
        if (!alive) return;
        const rows: ActivityItem[] = data.items ?? [];
        setItems(rows);
        if (rows.length) lastIdRef.current = rows[rows.length - 1].id;
      } catch {
        /* offline */
      }
    };

    const poll = async () => {
      try {
        const res = await fetch(`/api/activity?after=${lastIdRef.current}`);
        const data = await res.json();
        if (!alive) return;
        const rows: ActivityItem[] = data.items ?? [];
        if (rows.length) {
          lastIdRef.current = rows[rows.length - 1].id;
          setItems((prev) => [...prev, ...rows].slice(-300));
        }
      } catch {
        /* offline */
      }
    };

    initial();
    const t = setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length]);

  return (
    <div ref={boxRef} className={`${height} ${className} overflow-y-auto px-4 py-3 font-mono text-[11px]`}>
      {items.length === 0 && (
        <div className="flex h-full items-center justify-center text-zinc-700">
          Waiting for activity — import leads and run the pipeline.
        </div>
      )}
      {items.map((item) => (
        <div key={item.id} className="activity-row animate-log-in">
          <span className="tnum shrink-0 text-zinc-700">{fmtTime(item.createdAt)}</span>
          <span
            className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: LEVEL_COLOR[item.level] ?? LEVEL_COLOR.info }}
          />
          <span className="min-w-0 shrink-0 text-[10px] text-zinc-500">
            {item.actorName ? `${item.actorName} · ` : ""}{item.stage ?? ""}
          </span>
          <span
            className="break-words"
            style={{
              color:
                item.level === "error"
                  ? "#fca5a5"
                  : item.level === "warn"
                    ? "#fcd34d"
                    : item.level === "success"
                      ? "#d4d4d8"
                      : "#8b929b",
            }}
          >
            {item.message}
          </span>
        </div>
      ))}
    </div>
  );
}
