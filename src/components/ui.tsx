"use client";

import type { ReactNode, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { STATUS_META } from "@/lib/constants";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_META[status] ?? STATUS_META.new;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
        meta.bg,
        meta.border,
        meta.color,
        className
      )}
    >
      <span className="h-1 w-1 rounded-full" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}

/**
 * Raised surface. v1.6 renders every panel as *glass* — a translucent fill, a
 * lit top edge and a soft ambient shadow — instead of a flat bordered box.
 * `overflow-hidden` keeps inner content (tables, list rows) inside the
 * rounded corners without each caller having to remember.
 */
export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("glass glass-sheen overflow-hidden", className)}>{children}</div>
  );
}

export function PanelHeader({
  title,
  right,
  className,
}: {
  title: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5",
        className
      )}
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
        {title}
      </div>
      {right}
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "accent" | "ghost" | "danger" | "lime";
  loading?: boolean;
};

export function Btn({
  variant = "ghost",
  loading,
  children,
  className,
  disabled,
  ...rest
}: BtnProps) {
  const styles = {
    accent:
      "bg-accent text-white border border-white/10 hover:bg-[#ff6040] disabled:bg-panel3 disabled:text-zinc-600 disabled:border-line",
    lime: "bg-signal text-void border border-white/10 hover:bg-[#b8f35a] disabled:bg-panel3 disabled:text-zinc-600 disabled:border-line",
    ghost:
      "bg-white/[0.04] text-zinc-300 border border-white/10 hover:bg-white/[0.08] hover:border-white/20 hover:text-white disabled:bg-transparent disabled:text-zinc-700 disabled:border-line",
    danger:
      "bg-danger/10 text-danger border border-danger/30 hover:bg-danger/15 disabled:bg-transparent disabled:text-zinc-700 disabled:border-line",
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed",
        // A soft accent glow gives the primary action presence without a
        // gradient, which keeps it flat-premium rather than candy-coloured.
        variant === "accent" &&
          "shadow-[0_6px_20px_-8px_rgba(var(--color-accent-rgb),0.9)]",
        styles,
        className
      )}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cx(
        // shrink-0 is essential: in a flex row any content narrower than the
        // track lets flexbox shrink the fixed 36px width, which squashed the
        // switch to ~12px so its thumb overflowed and read as two dots.
        "relative h-[20px] w-[36px] shrink-0 cursor-pointer rounded-full border transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "border-signal/60 bg-signal/25" : "border-white/12 bg-white/[0.06]"
      )}
      aria-pressed={checked}
    >
      <span
        className={cx(
          "absolute top-[3px] h-[12px] w-[12px] rounded-full transition-all duration-150",
          checked ? "left-[19px] bg-signal" : "left-[3px] bg-zinc-500"
        )}
      />
    </button>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-[6px] w-full overflow-hidden rounded-full bg-white/[0.07]">
      <div
        className="h-full rounded-full bg-accent transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  icon,
}: {
  title: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-4 text-zinc-700">{icon}</div>}
      <div className="font-display text-sm font-semibold text-zinc-300">{title}</div>
      {hint && <div className="mt-1.5 max-w-sm font-mono text-[11px] text-zinc-600">{hint}</div>}
    </div>
  );
}

/**
 * Standard page masthead (v1.6). Every page previously repeated the same
 * breadcrumb + h1 markup inline, which drifted. Centralising it means the
 * "premium" title treatment is identical everywhere and only has to be
 * maintained once.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
      <div>
        <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
          {eyebrow}
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
          <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
            {title}
          </span>
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-2xl font-mono text-[11px] leading-relaxed text-zinc-500">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
