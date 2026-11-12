/**
 * Server-side half of the tag colour feature (v1.3).
 *
 * Kept separate from `tag-colors.ts` so that client components can import the
 * palette and style helpers without pulling in the Postgres settings module.
 */

import { getSetting, setSetting, SETTING_KEYS } from "./settings";
import { isHexColor, type TagColorMap } from "./tag-colors";

/** Reads and sanitises the stored colour map. Never throws. */
export async function getTagColors(): Promise<TagColorMap> {
  const raw = await getSetting(SETTING_KEYS.tagColors);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: TagColorMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const tag = String(k).trim();
      if (tag && isHexColor(v)) out[tag] = v.toLowerCase();
    }
    return out;
  } catch {
    return {};
  }
}

/** Sets (or clears, with `null`) one tag's colour and returns the new map. */
export async function setTagColor(
  tag: string,
  color: string | null
): Promise<TagColorMap> {
  const map = await getTagColors();
  const key = tag.trim();
  if (!key) return map;
  if (color === null) delete map[key];
  else if (isHexColor(color)) map[key] = color.toLowerCase();
  await setSetting(SETTING_KEYS.tagColors, JSON.stringify(map));
  return map;
}
