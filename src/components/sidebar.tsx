"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Rows3,
  SlidersHorizontal,
  CalendarClock,
  Compass,
  Palette,
  BarChart3,
  Play,
  Clapperboard,
  Table2,
  Sparkles,
  Mail,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const NAV = [
  { href: "/", label: "Command Center", icon: LayoutDashboard, exact: true },
  { href: "/leads", label: "Lead Pipeline", icon: Rows3, exact: false },
  { href: "/discover", label: "YouTube Discovery", icon: Compass, exact: false },
  { href: "/analytics", label: "KPI Dashboard", icon: BarChart3, exact: false },
  { href: "/source", label: "Sheet & Schedule", icon: CalendarClock, exact: false },
  { href: "/settings", label: "Connections", icon: SlidersHorizontal, exact: false },
  { href: "/customize", label: "Customize", icon: Palette, exact: false },
];

interface IntegrationState {
  youtube: boolean;
  gemini: boolean;
  llmProvider: "gemini" | "local";
  llmReady: boolean;
  localLlm: boolean;
  gmail: boolean;
  gmailEmail: string | null;
  sheet: boolean;
  sheetReuse?: boolean;
}

export function Sidebar() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const [integ, setInteg] = useState<IntegrationState | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        if (alive && data?.integrations) setInteg(data.integrations);
      } catch {
        /* offline */
      }
    };
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [pathname]);

  const density = theme.sidebarDensity;
  const navPy = density === "compact" ? "py-1.5" : density === "spacious" ? "py-3" : "py-2.5";
  const sectionGap = density === "compact" ? "pb-1" : density === "spacious" ? "pb-3" : "pb-2";

  const Dot = ({ ok }: { ok: boolean | undefined }) => (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{ background: ok ? "#a3e635" : "#3f444c" }}
    />
  );

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-white/[0.06] bg-[rgba(10,12,15,0.55)] backdrop-blur-xl">
      {/* Brand */}
      <Link href="/" className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-5 transition-opacity hover:opacity-80">
        <div
          className="flex h-9 w-9 items-center justify-center border shadow-[0_6px_18px_-8px_rgba(var(--color-accent-rgb),0.9)]"
          style={{
            borderColor: "rgba(var(--color-accent-rgb), 0.6)",
            background: "var(--color-accent)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <Play className="h-4 w-4 fill-void text-void" />
        </div>
        <div className="leading-none">
          <div className="font-display text-[15px] font-bold tracking-[0.22em] text-white">
            REELITY
          </div>
          <div className="mt-1 font-mono text-[9px] tracking-[0.3em] text-zinc-500">
            OUTBOUND OS
          </div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className={`px-2 ${sectionGap} font-mono text-[9px] tracking-[0.3em] text-zinc-600`}>
          SYSTEM
        </div>
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group mb-1 flex items-center gap-3 border px-3 ${navPy} text-[13px] transition-all duration-150 ${
                active
                  ? "border-accent/30 bg-accent/10 text-white shadow-[0_6px_18px_-12px_rgba(var(--color-accent-rgb),0.9)]"
                  : "border-transparent text-zinc-500 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-zinc-200"
              }`}
              style={{ borderRadius: "var(--radius, 0)" }}
            >
              <Icon
                className={`h-4 w-4 transition-colors ${
                  active
                    ? "text-[var(--color-accent)]"
                    : "text-zinc-600 group-hover:text-zinc-400"
                }`}
              />
              <span className="font-medium tracking-wide">{item.label}</span>
              {active && (
                <span
                  className="ml-auto h-1 w-1 rounded-full"
                  style={{ background: "var(--color-accent)" }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Integrations */}
      <div className="border-t border-white/[0.07] px-5 py-4">
        <div className={`${sectionGap} font-mono text-[9px] tracking-[0.3em] text-zinc-600`}>
          CONNECTIONS
        </div>
        <div className="space-y-2 font-mono text-[10px] text-zinc-500">
          <div className="flex items-center gap-2.5">
            <Dot ok={integ?.sheet} />
            <Table2 className="h-3 w-3 text-zinc-600" />
            <span className={integ?.sheet ? "text-zinc-400" : ""}>
              Google Sheet{integ?.sheet ? " · syncing" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Dot ok={integ?.youtube} />
            <Clapperboard className="h-3 w-3 text-zinc-600" />
            <span className={integ?.youtube ? "text-zinc-400" : ""}>YouTube Data API</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Dot ok={integ?.llmReady} />
            <Sparkles className="h-3 w-3 text-zinc-600" />
            <span className={integ?.llmReady ? "text-zinc-400" : ""}>
              {integ?.llmProvider === "local" ? "Local AI" : "Gemini"}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Dot ok={integ?.gmail} />
            <Mail className="h-3 w-3 text-zinc-600" />
            <span className={integ?.gmail ? "text-zinc-400" : ""}>
              {integ?.gmailEmail ?? "Gmail"}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.07] px-5 py-3 font-mono text-[9px] tracking-[0.25em] text-zinc-700">
        LOCAL · v1.0 · NO CAPTCHA HARMED
      </div>
    </aside>
  );
}
