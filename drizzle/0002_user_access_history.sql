-- Per-member page/action permissions and durable user audit history.
-- Existing accounts keep the current workspace access unless overridden.
CREATE TABLE IF NOT EXISTS "user_permissions" (
  "user_id" text PRIMARY KEY NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "permissions" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "updated_by" text,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- Audit references are intentionally not foreign keys so records survive user deletion.
CREATE TABLE IF NOT EXISTS "user_audit_log" (
  "id" serial PRIMARY KEY,
  "actor_id" text,
  "subject_user_id" text,
  "action" text NOT NULL,
  "details" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "user_audit_actor_idx" ON "user_audit_log" ("actor_id", "id");
CREATE INDEX IF NOT EXISTS "user_audit_subject_idx" ON "user_audit_log" ("subject_user_id", "id");

-- Preserve actor-attributed history already in the bounded activity feed.
INSERT INTO "user_audit_log" ("actor_id", "subject_user_id", "action", "details", "created_at")
SELECT a."actor_id", NULL, a."message",
       jsonb_build_object('level', a."level", 'stage', a."stage"), a."created_at"
FROM "activity_log" a
WHERE a."actor_id" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM "user_audit_log" u
    WHERE u."actor_id" = a."actor_id"
      AND u."action" = a."message"
      AND u."created_at" = a."created_at"
  );
