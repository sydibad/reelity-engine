import { getSetting, SETTING_KEYS } from "./settings";

export type OfferRoute = "podcast" | "standard";

export interface MailAttachment {
  filename: string;
  contentType: "application/pdf";
  data: Buffer;
}

export interface OfferAttachmentMetadata {
  filename: string;
  size: number;
}

interface StoredOfferPdf {
  filename: string;
  size: number;
  base64: string;
}

const KEYS: Record<OfferRoute, string> = {
  podcast: SETTING_KEYS.podcastOfferPdf,
  standard: SETTING_KEYS.standardOfferPdf,
};

export function offerPdfSettingKey(route: OfferRoute): string {
  return KEYS[route];
}

async function storedPdf(route: OfferRoute): Promise<StoredOfferPdf | null> {
  const raw = await getSetting(KEYS[route]);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredOfferPdf;
    if (!parsed.filename || !parsed.base64 || !Number.isFinite(parsed.size)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getOfferAttachment(route: OfferRoute): Promise<MailAttachment | undefined> {
  const saved = await storedPdf(route);
  if (!saved) return undefined;
  const data = Buffer.from(saved.base64, "base64");
  if (!data.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    throw new Error(`The saved ${route} offer PDF is invalid. Re-upload it in Settings.`);
  }
  return { filename: saved.filename, contentType: "application/pdf", data };
}

export async function getOfferAttachmentMetadata(): Promise<Record<OfferRoute, OfferAttachmentMetadata | null>> {
  const [podcast, standard] = await Promise.all([
    storedPdf("podcast"),
    storedPdf("standard"),
  ]);
  return {
    podcast: podcast ? { filename: podcast.filename, size: podcast.size } : null,
    standard: standard ? { filename: standard.filename, size: standard.size } : null,
  };
}

export function encodeOfferPdf(filename: string, bytes: Buffer): string {
  return JSON.stringify({ filename, size: bytes.length, base64: bytes.toString("base64") });
}

export function sanitizePdfFilename(name: string): string {
  const leaf = name.split(/[\\/]/).pop() ?? "offer.pdf";
  const safe = leaf.normalize("NFKC").replace(/[^\w.() -]/g, "_").trim().slice(0, 120);
  return (safe || "offer.pdf").toLowerCase().endsWith(".pdf") ? (safe || "offer.pdf") : `${safe || "offer"}.pdf`;
}
