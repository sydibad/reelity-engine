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
        "inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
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

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("border border-line bg-panel", className)}>{children}</div>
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
        "flex items-center justify-between border-b border-line px-4 py-2.5",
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
      "bg-accent text-white border border-accent hover:bg-[#ff6040] disabled:bg-panel3 disabled:text-zinc-600 disabled:border-line",
    lime: "bg-signal text-void border border-signal hover:bg-[#b8f35a] disabled:bg-panel3 disabled:text-zinc-600 disabled:border-line",
    ghost:
      "bg-transparent text-zinc-300 border border-line2 hover:border-zinc-500 hover:text-white disabled:text-zinc-700 disabled:border-line",
    danger:
      "bg-transparent text-danger border border-danger/40 hover:bg-danger/10 disabled:text-zinc-700 disabled:border-line",
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center gap-2 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed",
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
        "relative h-[18px] w-[34px] cursor-pointer border transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "border-signal bg-signal/20" : "border-line2 bg-panel3"
      )}
      aria-pressed={checked}
    >
      <span
        className={cx(
          "absolute top-[2px] h-[12px] w-[12px] transition-all duration-150",
          checked ? "left-[18px] bg-signal" : "left-[3px] bg-zinc-600"
        )}
      />
    </button>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-[5px] w-full overflow-hidden bg-panel3">
      <div
        className="h-full bg-accent transition-all duration-300"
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
