/**
 * Tag colours (v1.3).
 *
 * Users can pick a colour per tag; the choice is stored as a JSON object in
 * `settings.TAG_COLORS` (`{ "VIP": "#f59e0b" }`). Anything without an override
 * falls back to a deterministic colour derived from the tag's name, so a new
 * tag is never colourless and never needs a save before it looks right.
 *
 * The palette, hashing and style helpers are pure and client-safe. The two
 * read/write helpers touch Postgres, so they live in `tag-colors-server.ts`;
 * client components must only import THIS file.
 */

/** Readable on the dark panel background. */
export const TAG_PALETTE = [
  { name: "slate", hex: "#94a3b8" },
  { name: "red", hex: "#f87171" },
  { name: "amber", hex: "#fbbf24" },
  { name: "lime", hex: "#a3e635" },
  { name: "emerald", hex: "#34d399" },
  { name: "cyan", hex: "#22d3ee" },
  { name: "blue", hex: "#60a5fa" },
  { name: "violet", hex: "#a78bfa" },
  { name: "fuchsia", hex: "#e879f9" },
  { name: "rose", hex: "#fb7185" },
] as const;

export type TagColorMap = Record<string, string>;

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isHexColor(v: unknown): v is string {
  return typeof v === "string" && HEX_RE.test(v);
}

/** Deterministic fallback so an un-coloured tag still gets a stable colour. */
export function defaultTagColor(tag: string): string {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) >>> 0;
  return TAG_PALETTE[h % TAG_PALETTE.length].hex;
}

/** Resolves the colour for one tag, honouring overrides then the hash fallback. */
export function resolveTagColor(tag: string, map: TagColorMap): string {
  return map[tag] ?? defaultTagColor(tag);
}

/**
 * Inline style for a tag chip: coloured text + border on a tinted background.
 * Uses `color-mix` so a single hex drives text, border and fill consistently.
 */
export function tagChipStyle(tag: string, map: TagColorMap): React.CSSProperties {
  const color = resolveTagColor(tag, map);
  return {
    color,
    borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
    backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
    // Chips are pills in v1.6 so they match the rest of the glass language.
    borderRadius: "999px",
  };
}
