import { deleteSetting, setSetting } from "@/lib/settings";
import {
  encodeOfferPdf,
  offerPdfSettingKey,
  sanitizePdfFilename,
  type OfferRoute,
} from "@/lib/mail-attachments";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_PDF_BYTES = 8 * 1024 * 1024;

function offerRoute(value: FormDataEntryValue | unknown): OfferRoute | null {
  return value === "podcast" || value === "standard" ? value : null;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const route = offerRoute(form.get("route"));
    const file = form.get("file");
    if (!route) return Response.json({ error: "Choose podcast or standard YouTube." }, { status: 400 });
    if (!(file instanceof File)) return Response.json({ error: "Choose a PDF file to upload." }, { status: 400 });
    if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) {
      return Response.json({ error: "Only PDF files are accepted." }, { status: 415 });
    }
    if (!file.size || file.size > MAX_PDF_BYTES) {
      return Response.json({ error: "PDF must be between 1 byte and 8 MB." }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
      return Response.json({ error: "This file does not have a valid PDF signature." }, { status: 415 });
    }
    const filename = sanitizePdfFilename(file.name);
    await setSetting(offerPdfSettingKey(route), encodeOfferPdf(filename, bytes));
    return Response.json({ ok: true, route, filename, size: bytes.length });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "PDF upload failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const route = offerRoute(body?.route);
    if (!route) return Response.json({ error: "Choose podcast or standard YouTube." }, { status: 400 });
    await deleteSetting(offerPdfSettingKey(route));
    return Response.json({ ok: true, route });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not remove the PDF." },
      { status: 500 }
    );
  }
}
