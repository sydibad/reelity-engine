import { db } from "@/db";
import { leads, leadVideos } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { logActivityForRequest } from "@/lib/activity";
import { invalidateDeletedLeadCache, rememberDeletedLead } from "@/lib/deleted-leads";
import { isSuppressed } from "@/lib/suppression";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const leadId = parseInt(id, 10);
    if (!Number.isFinite(leadId)) return Response.json({ error: "Invalid id" }, { status: 400 });
    const lead = (await db.select().from(leads).where(eq(leads.id, leadId)))[0];
    if (!lead) return Response.json({ error: "Lead not found" }, { status: 404 });
    const videos = await db
      .select()
      .from(leadVideos)
      .where(eq(leadVideos.leadId, leadId))
      .orderBy(asc(leadVideos.publishedAt));
    return Response.json({
      lead,
      videos: videos.reverse(),
      suppressed: await isSuppressed(lead.email),
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load lead" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const leadId = parseInt(id, 10);
    if (!Number.isFinite(leadId)) return Response.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();

    const current = (await db.select().from(leads).where(eq(leads.id, leadId)))[0];
    if (!current) return Response.json({ error: "Lead not found" }, { status: 404 });

    const patch: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      patch.email = email || null;
      patch.emailSource = email ? "manual" : null;
      // Adding an email to a lead that was waiting for one moves it forward.
      if (email && current.status === "email_required" && current.emailCopy) {
        patch.status = "ready";
      }
      if (!email && current.status === "ready") {
        patch.status = "email_required";
      }
    }
    // Custom tags — array of free-text labels ("Email not found", "VIP", …).
    if (Array.isArray(body.tags)) {
      const tags = [...new Set(
        body.tags
          .map((t: unknown) => String(t).trim().slice(0, 40))
          .filter((t: string) => t.length > 0)
      )].slice(0, 12);
      patch.tags = JSON.stringify(tags);
    }
    if (typeof body.emailSubject === "string") patch.emailSubject = body.emailSubject;
    if (typeof body.emailCopy === "string") patch.emailCopy = body.emailCopy;
    if (current.status === "needs_review" && typeof body.emailCopy === "string") {
      const hasCopy = body.emailCopy.trim().length > 0;
      const effectiveEmail = typeof body.email === "string" ? body.email.trim() : current.email;
      // Saving a manually reviewed edit is the explicit release action. Require
      // the user to re-approve the copy before it can be drafted or sent.
      patch.status = hasCopy ? (effectiveEmail ? "ready" : "email_required") : "researched";
      patch.approved = false;
      patch.error = null;
    }
    if (typeof body.approved === "boolean") {
      if (body.approved) {
        const approvalEligible =
          ["ready", "drafted"].includes(current.status) &&
          Boolean(current.email?.trim()) &&
          Boolean(current.emailSubject?.trim()) &&
          Boolean(current.emailCopy?.trim());
        if (!approvalEligible) {
          return Response.json(
            { error: "Only leads with ready or drafted status and a complete email can be approved." },
            { status: 409 }
          );
        }
      }
      patch.approved = body.approved;
    }
    if (Object.hasOwn(body, "podcastMode")) {
      if (body.podcastMode !== null && typeof body.podcastMode !== "boolean") {
        return Response.json({ error: "podcastMode must be true, false, or null for automatic detection." }, { status: 400 });
      }
      patch.podcastMode = body.podcastMode;
      // Returning to Auto clears the cached AI result so the next generation
      // run re-evaluates the channel using the latest model and channel data.
      if (body.podcastMode === null) {
        patch.podcastDetected = null;
        patch.podcastRouteReason = null;
      }
    }

    if (body.requeue === true) {
      // Resume from the furthest complete work already saved. In particular,
      // a Gmail send failure must not send a generated email back through the
      // expensive generation stage. Keep an existing draft eligible for send.
      const hasEmailCopy = Boolean(current.emailSubject?.trim() && current.emailCopy?.trim());
      const hasContact = Boolean(current.email?.trim());
      const backTo = current.status === "failed"
        ? hasEmailCopy
          ? hasContact
            ? current.gmailDraftId ? "drafted" : "ready"
            : "email_required"
          : current.channelName ? "researched" : "new"
        : "researched";
      patch.status = backTo;
      patch.error = null;
      if (backTo !== "drafted" && backTo !== "ready") patch.approved = false;
    }

    await db.update(leads).set(patch).where(eq(leads.id, leadId));
    await logActivityForRequest(request, `Updated lead ${current.channelName ?? `#${leadId}`}`, {
      leadId,
      level: "info",
      stage: "leads",
    });
    if (current.status === "needs_review" && typeof body.emailCopy === "string" && body.emailCopy.trim()) {
      await logActivityForRequest(request, `Manual routing review accepted for ${current.channelName ?? `lead #${leadId}`}`, {
        leadId,
        level: "info",
        stage: "generate",
      });
    }
    scheduleSheetSync();
    const updated = (await db.select().from(leads).where(eq(leads.id, leadId)))[0];
    return Response.json({ lead: updated });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const leadId = parseInt(id, 10);
    if (!Number.isFinite(leadId)) return Response.json({ error: "Invalid id" }, { status: 400 });
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
    let archiveId: number | null = null;
    if (lead) {
      const videos = await db.select().from(leadVideos).where(eq(leadVideos.leadId, lead.id));
      archiveId = await rememberDeletedLead({
        leadId: lead.id,
        videoId: lead.videoId,
        channelId: lead.channelId,
        channelUrl: lead.channelUrl,
        email: lead.email,
        channelName: lead.channelName,
        reason: "single delete",
        snapshot: { lead, videos },
      });
      invalidateDeletedLeadCache();
    }
    await db.delete(leadVideos).where(eq(leadVideos.leadId, leadId));
    await db.delete(leads).where(eq(leads.id, leadId));
    scheduleSheetSync();
    await logActivityForRequest(request, `Deleted lead #${leadId}`, { level: "warn", stage: "leads" });
    return Response.json({ deleted: true, archiveId });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 }
    );
  }
}
