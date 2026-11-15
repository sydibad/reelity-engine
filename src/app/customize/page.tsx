"use client";

import { RotateCcw } from "lucide-react";
import { Btn, cx, Panel, PanelHeader, Toggle } from "@/components/ui";
import {
  ACCENT_PRESETS,
  DEFAULT_THEME,
  useTheme,
  type ThemeConfig,
} from "@/components/theme-provider";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
        {title}
      </div>
      {children}
    </div>
  );
}

function Radio<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ id: T; label: string; hint?: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            "cursor-pointer border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
            value === o.id
              ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
              : "border-white/[0.08] text-zinc-500 hover:text-zinc-300"
          )}
          style={{ borderRadius: "var(--radius)" }}
          title={o.hint}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function CustomizePage() {
  const { theme, update, reset } = useTheme();

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / SETTINGS
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            Customize
          </h1>
        </div>
        <Btn variant="ghost" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
        </Btn>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Accent color */}
        <Panel>
          <PanelHeader title="Accent color" />
          <div className="p-4">
            <div className="grid grid-cols-5 gap-2">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.hex}
                  onClick={() => update("accent", p.hex)}
                  className={cx(
                    "group flex cursor-pointer flex-col items-center gap-2 border p-3 transition-colors",
                    theme.accent === p.hex
                      ? "border-white/40 bg-white/5"
                      : "border-white/[0.08] hover:border-white/[0.2]"
                  )}
                  style={{ borderRadius: "var(--radius)" }}
                >
                  <span
                    className="h-8 w-8 border border-white/10"
                    style={{
                      background: p.hex,
                      borderRadius: "var(--radius)",
                    }}
                  />
                  <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-zinc-500 group-hover:text-zinc-300">
                    {p.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Custom hex
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.accent}
                  onChange={(e) => update("accent", e.target.value)}
                  className="h-9 w-14 cursor-pointer border border-white/[0.09] bg-void"
                />
                <input
                  defaultValue={theme.accent}
                  key={theme.accent} // Forces re-render with new default when theme changes externally
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (/^#[0-9a-fA-F]{6}$/.test(v)) update("accent", v);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const v = e.currentTarget.value.trim();
                      if (/^#[0-9a-fA-F]{6}$/.test(v)) update("accent", v);
                    }
                  }}
                  placeholder="#ff4d2e"
                  maxLength={7}
                  className="w-28 border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                />
              </div>
              <div className="mt-1 font-mono text-[9px] text-zinc-600">
                Pick a color or paste a hex code (press Enter to apply).
              </div>
            </div>

            {/* Live preview */}
            <div className="mt-4 glass-2 p-4">
              <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                Preview
              </div>
              <div className="flex flex-wrap gap-2">
                <span
                  className="inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
                  style={{
                    borderColor: `${theme.accent}60`,
                    background: `${theme.accent}15`,
                    color: theme.accent,
                    borderRadius: "var(--radius)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: theme.accent }}
                  />
                  Status pill
                </span>
                <button
                  className="cursor-default px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white"
                  style={{
                    background: theme.accent,
                    borderRadius: "var(--radius)",
                  }}
                >
                  Primary button
                </button>
                <button
                  className="cursor-default border px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em]"
                  style={{
                    borderColor: `${theme.accent}80`,
                    color: theme.accent,
                    borderRadius: "var(--radius)",
                  }}
                >
                  Ghost button
                </button>
              </div>
            </div>
          </div>
        </Panel>

        {/* Appearance */}
        <Panel>
          <PanelHeader title="Appearance" />
          <div className="p-4">
            <Section title="Sidebar density">
              <Radio<ThemeConfig["sidebarDensity"]>
                options={[
                  { id: "compact", label: "Compact" },
                  { id: "default", label: "Default" },
                  { id: "spacious", label: "Spacious" },
                ]}
                value={theme.sidebarDensity}
                onChange={(v) => update("sidebarDensity", v)}
              />
            </Section>

            <Section title="Interface font size">
              <Radio<ThemeConfig["fontSize"]>
                options={[
                  { id: "small", label: "Small", hint: "13px" },
                  { id: "default", label: "Default", hint: "14px" },
                  { id: "large", label: "Large", hint: "15px" },
                ]}
                value={theme.fontSize}
                onChange={(v) => update("fontSize", v)}
              />
            </Section>

            <Section title="Corner style">
              <Radio<ThemeConfig["borderRadius"]>
                options={[
                  { id: "sharp", label: "Sharp", hint: "glass, squared" },
                  { id: "subtle", label: "Subtle", hint: "glass, soft" },
                  { id: "rounded", label: "Rounded", hint: "glass, pill" },
                ]}
                value={theme.borderRadius}
                onChange={(v) => update("borderRadius", v)}
              />
              <div className="mt-2 font-mono text-[9px] leading-relaxed text-zinc-600">
                Corners only. The frosted surfaces, lit edges and shadows stay
                either way — this does not revert to the old flat look.
              </div>
            </Section>

            <Section title="Ambient glow">
              <Radio<ThemeConfig["ambient"]>
                options={[
                  { id: "off", label: "Off", hint: "flat black" },
                  { id: "subtle", label: "Subtle", hint: "default" },
                  { id: "strong", label: "Strong", hint: "more colour" },
                ]}
                value={theme.ambient}
                onChange={(v) => update("ambient", v)}
              />
              <div className="mt-2 font-mono text-[9px] leading-relaxed text-zinc-600">
                The soft colour behind the interface that the glass panels pick
                up. Off gives a plain black backdrop.
              </div>
            </Section>

            <Section title="Noise texture overlay">
              <div className="flex items-center gap-3">
                <Toggle
                  checked={theme.showNoise}
                  onChange={(v) => update("showNoise", v)}
                />
                <span className="font-mono text-[11px] text-zinc-400">
                  {theme.showNoise ? "Visible" : "Hidden"}
                </span>
              </div>
            </Section>

            <div className="mt-6 border-t border-white/[0.07] pt-4 font-mono text-[10px] leading-relaxed text-zinc-600">
              All settings are stored locally in your browser and apply instantly.
              They do not affect the pipeline, API, or generated emails.
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
