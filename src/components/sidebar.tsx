"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Rows3,
  SlidersHorizontal,
  CalendarClock,
  Compass,
  BarChart3,
  Clapperboard,
  Table2,
  Sparkles,
  Mail,
  Cloud,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { authClient } from "@/lib/auth-client";
import { BrandLockup } from "@/components/brand-lockup";
import { DEFAULT_MEMBER_PERMISSIONS } from "@/lib/access-control";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, exact: true, permission: "dashboard.view" },
  { href: "/leads", label: "Lead Pipeline", icon: Rows3, exact: false, permission: "leads.view" },
  { href: "/discover", label: "Discovery Engine", icon: Compass, exact: false, permission: "discovery.view" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, exact: false, permission: "analytics.view" },
  { href: "/source", label: "Scheduler", icon: CalendarClock, exact: false, permission: "scheduler.view" },
];

function StatusDot({ ok }: { ok: boolean | undefined }) {
  return <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: ok ? "#a3e635" : "#3f444c" }} />;
}

interface IntegrationState {
  youtube: boolean;
  gemini: boolean;
  llmProvider: "gemini" | "local";
  llmReady: boolean;
  localLlm: boolean;
  gmail: boolean;
  gmailEmail: string | null;
  sheet: boolean;
  cloudflare: boolean;
  cfRay: string | null;
  sheetReuse?: boolean;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const { data: authSession } = authClient.useSession();
  const isAdmin = authSession?.user?.role === "admin";
  const [permissions, setPermissions] = useState<string[]>([...DEFAULT_MEMBER_PERMISSIONS]);
  const [integ, setInteg] = useState<IntegrationState | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = [
    ...NAV.filter((item) => isAdmin || permissions.includes(item.permission)),
    ...(isAdmin ? [
      { href: "/users", label: "Users", icon: UserRound, exact: false },
      { href: "/settings", label: "Connections", icon: SlidersHorizontal, exact: false },
    ] : []),
  ];

  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!userId || isAdmin) return;
    let alive = true;
    fetch("/api/access", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (alive && Array.isArray(data?.permissions)) setPermissions(data.permissions);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [authSession?.user?.id, isAdmin, pathname]);

  useEffect(() => {
    // Reset the overlay when route navigation completes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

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

  if (pathname === "/sign-in" || pathname.startsWith("/reset-password") || pathname.startsWith("/u/")) return null;

  const density = theme.sidebarDensity;
  const navPy = density === "compact" ? "py-1.5" : density === "spacious" ? "py-3" : "py-2.5";
  const sectionGap = density === "compact" ? "pb-1" : density === "spacious" ? "pb-3" : "pb-2";

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
  }

  return (
    <>
      <header className="mobile-topbar fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#111214] px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200 transition-colors hover:bg-white/[0.06]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link href="/" aria-label="Reelity home" className="ml-auto flex flex-col items-center justify-center">
          <BrandLockup size="mobile" priority />
        </Link>
      </header>

      {mobileOpen && (
        <div id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Main navigation" className="fixed inset-0 z-50 overflow-y-auto bg-[#111214] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] lg:hidden">
          <div className="flex h-12 items-center justify-between border-b border-white/[0.08] pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500">Navigation</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="flex h-10 w-10 items-center justify-center border border-white/10 text-zinc-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-4 grid gap-2">
            {navItems.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-12 items-center gap-3 border px-4 text-sm ${
                    active
                      ? "border-accent/35 bg-accent/10 text-white"
                      : "border-white/[0.06] bg-white/[0.025] text-zinc-300 active:bg-white/[0.08]"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-accent" : "text-zinc-500"}`} />
                  <span>{item.label}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
                </Link>
              );
            })}
          </nav>
          {isAdmin && (
            <Link
              href="/settings"
              className="mt-5 flex min-h-12 items-center justify-between border border-white/[0.08] px-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400"
            >
              Connections
              <span className="flex gap-1.5">
                {[integ?.youtube, integ?.llmReady, integ?.gmail, integ?.sheet, integ?.cloudflare].map((ok, i) => (
                  <span key={i} className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-signal" : "bg-zinc-700"}`} />
                ))}
              </span>
            </Link>
          )}
          <button onClick={signOut} className="mt-4 flex min-h-11 w-full items-center gap-3 border border-white/[0.08] px-4 text-left text-sm text-zinc-400 hover:bg-white/[0.04] hover:text-white">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/[0.08] bg-[#111214] lg:flex">
        {/* Brand */}
        <Link
          href="/"
          aria-label="Reelity home"
          className="flex w-full flex-col items-center justify-center border-b border-white/[0.07] px-6 py-4 transition-opacity hover:opacity-80"
        >
          <BrandLockup size="sidebar" priority />
        </Link>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className={`px-2 ${sectionGap} font-mono text-[9px] tracking-[0.3em] text-zinc-600`}>
            SYSTEM
          </div>
            {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group mb-1 flex items-center gap-3 border px-3 ${navPy} text-[13px] transition-all duration-150 ${
                  active
                      ? "border-accent/30 bg-accent/10 text-white"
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
        {isAdmin && <div className="border-t border-white/[0.07] px-5 py-4">
          <div className={`${sectionGap} font-mono text-[9px] tracking-[0.3em] text-zinc-600`}>
            CONNECTIONS
          </div>
          <div className="space-y-2 font-mono text-[10px] text-zinc-500">
            <div className="flex items-center gap-2.5">
              <StatusDot ok={integ?.sheet} />
              <Table2 className="h-3 w-3 text-zinc-600" />
              <span className={integ?.sheet ? "text-zinc-400" : ""}>
                Google Sheet{integ?.sheet ? " · syncing" : ""}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusDot ok={integ?.youtube} />
              <Clapperboard className="h-3 w-3 text-zinc-600" />
              <span className={integ?.youtube ? "text-zinc-400" : ""}>YouTube Data API</span>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusDot ok={integ?.llmReady} />
              <Sparkles className="h-3 w-3 text-zinc-600" />
              <span className={integ?.llmReady ? "text-zinc-400" : ""}>
                {integ?.llmProvider === "local" ? "Self-hosted AI" : "Gemini"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusDot ok={integ?.gmail} />
              <Mail className="h-3 w-3 text-zinc-600" />
              <span className={integ?.gmail ? "text-zinc-400" : ""}>
                {integ?.gmailEmail ?? "Gmail"}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <StatusDot ok={integ?.cloudflare} />
              <Cloud className="mt-0.5 h-3 w-3 shrink-0 text-zinc-600" />
              <span className="min-w-0">
                <span className={integ?.cloudflare ? "text-zinc-400" : ""}>Cloudflare</span>
                <span className="mt-0.5 block truncate text-[8px] text-zinc-600" title={`cf-ray: ${integ?.cfRay ?? "unavailable"}`}>
                  cf-ray: {integ?.cfRay ?? "unavailable"}
                </span>
              </span>
            </div>
          </div>
        </div>}

        <div className="border-t border-white/[0.07] px-5 py-3">
          <div className="truncate text-[10px] text-zinc-500" title={authSession?.user?.email ?? ""}>{authSession?.user?.email}</div>
          <button onClick={signOut} className="mt-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600 hover:text-white">
            <LogOut className="h-3 w-3" /> Sign out
          </button>
          <div className="mt-3 font-mono text-[9px] tracking-[0.25em] text-zinc-700">WORKSPACE · v1.7</div>
        </div>
      </aside>
    </>
  );
}
