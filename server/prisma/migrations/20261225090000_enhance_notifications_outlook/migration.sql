-- Enhance notifications & notification_deliveries for Outlook (Microsoft Graph API), Deep-Links, and Retry

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'delivery_status' AND e.enumlabel = 'SKIPPED'
  ) THEN
    ALTER TYPE "delivery_status" ADD VALUE 'SKIPPED';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'template_variant'
  ) THEN
    CREATE TYPE "template_variant" AS ENUM (
      'NEW_ASSIGNMENT',
      'ACTION_REQUIRED',
      'STATUS_UPDATE',
      'RESULT_ANNOUNCEMENT'
    );
  END IF;
END $$;

ALTER TABLE "notifications"
  ADD COLUMN IF NOT EXISTS "template_variant" "template_variant",
  ADD COLUMN IF NOT EXISTS "target_path" VARCHAR(500),
  ADD COLUMN IF NOT EXISTS "payload_json" JSONB;

ALTER TABLE "notification_deliveries"
  ADD COLUMN IF NOT EXISTS "provider" VARCHAR(30) NOT NULL DEFAULT 'GRAPH',
  ADD COLUMN IF NOT EXISTS "last_attempt_at" TIMESTAMPTZ(6),
  ADD COLUMN IF NOT EXISTS "next_retry_at" TIMESTAMPTZ(6),
  ADD COLUMN IF NOT EXISTS "provider_message_id" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE UNIQUE INDEX IF NOT EXISTS "notification_deliveries_notification_id_channel_key"
  ON "notification_deliveries"("notification_id", "channel");

CREATE INDEX IF NOT EXISTS "notification_deliveries_status_next_retry_at_idx"
  ON "notification_deliveries"("status", "next_retry_at");
