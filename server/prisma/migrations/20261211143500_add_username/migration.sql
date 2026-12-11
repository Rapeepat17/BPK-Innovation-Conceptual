-- Add nullable username first so existing rows can be backfilled safely
ALTER TABLE "users" ADD COLUMN "username" VARCHAR(50);

-- Backfill existing users with their employee_id
UPDATE "users" SET "username" = "employee_id" WHERE "username" IS NULL;

-- Enforce NOT NULL and UNIQUE constraint
ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
