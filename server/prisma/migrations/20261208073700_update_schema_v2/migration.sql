-- CreateEnum
CREATE TYPE "actor_role" AS ENUM ('USER', 'ADMIN', 'WORKING_TEAM', 'SYSTEM');

-- CreateEnum
CREATE TYPE "abstract_source" AS ENUM ('ORIGINAL', 'EDITED');

-- CreateEnum
CREATE TYPE "score_type" AS ENUM ('NUMERIC', 'RATING');

-- CreateEnum
CREATE TYPE "reviewer_role" AS ENUM ('ADMIN', 'WORKING_TEAM');

-- CreateEnum
CREATE TYPE "review_status" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "comment_target_type" AS ENUM ('GENERAL', 'PAGE', 'SLIDE');

-- CreateEnum
CREATE TYPE "ai_extraction_source" AS ENUM ('RULE_BASED', 'HYBRID', 'AI', 'CACHE');

-- CreateEnum
CREATE TYPE "audit_category" AS ENUM ('AUTH', 'SUBMISSION', 'REVIEW', 'CONFIRM', 'ADMIN');

-- CreateEnum
CREATE TYPE "delivery_status" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- AlterEnum
CREATE TYPE "contest_decision_new" AS ENUM ('PENDING', 'WILL_SUBMIT', 'WILL_NOT_SUBMIT');
ALTER TABLE "public"."project_cycles" ALTER COLUMN "contest_decision" DROP DEFAULT;
ALTER TABLE "project_cycles" ALTER COLUMN "contest_decision" TYPE "contest_decision_new" USING ("contest_decision"::text::"contest_decision_new");
ALTER TYPE "contest_decision" RENAME TO "contest_decision_old";
ALTER TYPE "contest_decision_new" RENAME TO "contest_decision";
DROP TYPE "public"."contest_decision_old";
ALTER TABLE "project_cycles" ALTER COLUMN "contest_decision" SET DEFAULT 'PENDING';

-- AlterEnum
CREATE TYPE "file_type_new" AS ENUM ('PDF', 'PPT', 'PPTX', 'DOCX', 'IMAGE', 'OTHER');
ALTER TABLE "file_versions" ALTER COLUMN "file_type" TYPE "file_type_new" USING ("file_type"::text::"file_type_new");
ALTER TABLE "review_attachments" ALTER COLUMN "file_type" TYPE "file_type_new" USING ("file_type"::text::"file_type_new");
ALTER TYPE "file_type" RENAME TO "file_type_old";
ALTER TYPE "file_type_new" RENAME TO "file_type";
DROP TYPE "public"."file_type_old";

-- AlterEnum
ALTER TABLE "notifications" DROP COLUMN "channel";
DROP TYPE "public"."notification_channel";
CREATE TYPE "notification_channel" AS ENUM ('EMAIL');

-- AlterEnum
CREATE TYPE "review_decision_new" AS ENUM ('PASS', 'REVISION');
ALTER TABLE "reviews" ALTER COLUMN "decision" TYPE "review_decision_new" USING ("decision"::text::"review_decision_new");
ALTER TYPE "review_decision" RENAME TO "review_decision_old";
ALTER TYPE "review_decision_new" RENAME TO "review_decision";
DROP TYPE "public"."review_decision_old";

-- AlterEnum
CREATE TYPE "review_stage_new" AS ENUM ('PLAN', 'STUDY');
ALTER TABLE "review_rounds" ALTER COLUMN "review_stage" TYPE "review_stage_new" USING ("review_stage"::text::"review_stage_new");
ALTER TYPE "review_stage" RENAME TO "review_stage_old";
ALTER TYPE "review_stage_new" RENAME TO "review_stage";
DROP TYPE "public"."review_stage_old";

-- AlterEnum
CREATE TYPE "user_role_new" AS ENUM ('USER', 'ADMIN', 'WORKING_TEAM');
ALTER TABLE "public"."users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "user_role_new" USING ("role"::text::"user_role_new");
ALTER TYPE "user_role" RENAME TO "user_role_old";
ALTER TYPE "user_role_new" RENAME TO "user_role";
DROP TYPE "public"."user_role_old";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'USER';

-- DropForeignKey
ALTER TABLE "ai_job_files" DROP CONSTRAINT "ai_job_files_version_id_fkey";

-- DropForeignKey
ALTER TABLE "review_rounds" DROP CONSTRAINT "review_rounds_version_id_fkey";

-- DropForeignKey
ALTER TABLE "status_histories" DROP CONSTRAINT "status_histories_changed_by_fkey";

-- DropIndex
DROP INDEX "ai_job_files_ai_job_id_version_id_key";

-- DropIndex
DROP INDEX "file_versions_file_id_version_number_key";

-- DropIndex
DROP INDEX "project_types_type_name_key";

-- AlterTable
ALTER TABLE "ai_job_files" ADD COLUMN     "file_checksum_sha256" VARCHAR(64),
ADD COLUMN     "file_size" BIGINT NOT NULL,
ADD COLUMN     "file_type" "file_type" NOT NULL,
ADD COLUMN     "original_file_name" VARCHAR(255) NOT NULL,
ADD COLUMN     "storage_key" TEXT NOT NULL,
ADD COLUMN     "storage_provider" "storage_provider" NOT NULL DEFAULT 'LOCAL',
ALTER COLUMN "version_id" DROP NOT NULL,
DROP COLUMN "file_role",
ADD COLUMN     "file_role" VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE "ai_processing_jobs" ADD COLUMN     "ai_ms" INTEGER,
ADD COLUMN     "extraction_source" "ai_extraction_source" NOT NULL,
ADD COLUMN     "missing_fields" JSONB,
ADD COLUMN     "model_name" VARCHAR(100),
ADD COLUMN     "parse_ms" INTEGER,
ADD COLUMN     "pipeline_version" VARCHAR(50),
ADD COLUMN     "requested_by" UUID NOT NULL,
ADD COLUMN     "rule_ms" INTEGER,
ADD COLUMN     "total_ms" INTEGER,
ALTER COLUMN "cycle_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "actor_name_snapshot" VARCHAR(150) NOT NULL,
ADD COLUMN     "actor_role" "actor_role" NOT NULL,
ADD COLUMN     "category" "audit_category" NOT NULL,
ADD COLUMN     "sub_type" VARCHAR(40);

-- AlterTable
ALTER TABLE "departments" ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "evaluation_criteria" ADD COLUMN     "parent_criterion_id" INTEGER,
ADD COLUMN     "rating_options" JSONB,
ADD COLUMN     "score_type" "score_type" NOT NULL DEFAULT 'NUMERIC',
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL;

-- AlterTable
ALTER TABLE "file_versions" DROP COLUMN "created_at",
ADD COLUMN     "file_index" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "is_final_deliverable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "version_label" VARCHAR(50) NOT NULL,
ALTER COLUMN "version_number" DROP DEFAULT,
ALTER COLUMN "version_number" SET DATA TYPE VARCHAR(30);

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "error_message",
DROP COLUMN "recipient_email",
DROP COLUMN "sent_at",
DROP COLUMN "status",
ADD COLUMN     "event_key" VARCHAR(180) NOT NULL,
ADD COLUMN     "event_type" VARCHAR(60) NOT NULL,
ADD COLUMN     "is_read" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "read_at" TIMESTAMPTZ(6),
ADD COLUMN     "recipient_role" "user_role" NOT NULL;

-- AlterTable
ALTER TABLE "project_cycles" DROP COLUMN "ai_status",
ADD COLUMN     "abstract_source" "abstract_source" NOT NULL DEFAULT 'ORIGINAL',
ADD COLUMN     "abstract_text" TEXT,
ADD COLUMN     "ai_confirmed_at" TIMESTAMPTZ(6),
ADD COLUMN     "approved_review_round_id" UUID,
ADD COLUMN     "contest_note" TEXT,
ADD COLUMN     "contest_submitted_at" TIMESTAMPTZ(6),
ADD COLUMN     "contest_submitted_by" UUID,
ADD COLUMN     "final_abstract_text" TEXT,
ADD COLUMN     "final_change_note" TEXT,
ADD COLUMN     "final_version_id" UUID,
ADD COLUMN     "fiscal_year" INTEGER NOT NULL,
ADD COLUMN     "is_substantive_change" BOOLEAN NOT NULL DEFAULT false,
DROP COLUMN "final_program_level",
ADD COLUMN     "final_program_level" VARCHAR(40);

-- AlterTable
ALTER TABLE "project_members" ADD COLUMN     "member_employee_id" VARCHAR(10),
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "project_types" ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "type_code" VARCHAR(30) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL,
ALTER COLUMN "type_name" SET DATA TYPE VARCHAR(150);

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "contact_phone" VARCHAR(50),
ADD COLUMN     "expected_outcomes" TEXT,
ADD COLUMN     "objectives" TEXT;

-- AlterTable
ALTER TABLE "review_attachments" DROP COLUMN "created_at",
ADD COLUMN     "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "review_comments" DROP COLUMN "comment_type",
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "target_number" VARCHAR(50),
ADD COLUMN     "target_type" "comment_target_type" NOT NULL DEFAULT 'GENERAL',
ADD COLUMN     "version_id" UUID;

-- AlterTable
ALTER TABLE "review_rounds" DROP COLUMN "required_qualified_count",
DROP COLUMN "version_id",
ADD COLUMN     "average_total_score" DECIMAL(6,2),
ADD COLUMN     "max_total_score" DECIMAL(6,2),
ADD COLUMN     "required_count" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "reviewed_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "version_label" VARCHAR(50) NOT NULL,
DROP COLUMN "final_program_level",
ADD COLUMN     "final_program_level" VARCHAR(40);

-- AlterTable
ALTER TABLE "review_scores" DROP COLUMN "comment",
ADD COLUMN     "criterion_title_snapshot" VARCHAR(255) NOT NULL,
ADD COLUMN     "max_score_snapshot" DECIMAL(6,2) NOT NULL,
ADD COLUMN     "rating_label" VARCHAR(100),
ALTER COLUMN "score" DROP NOT NULL;

-- AlterTable
ALTER TABLE "reviews" DROP COLUMN "assigned_level",
ADD COLUMN     "assessed_level" VARCHAR(40),
ADD COLUMN     "max_total_score" DECIMAL(6,2),
ADD COLUMN     "review_status" "review_status" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "reviewer_role" "reviewer_role" NOT NULL,
ADD COLUMN     "started_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "status_histories" ADD COLUMN     "action_label" VARCHAR(255) NOT NULL,
ADD COLUMN     "actor_role" "actor_role" NOT NULL,
ALTER COLUMN "changed_by" DROP NOT NULL;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "employee_id" VARCHAR(10) NOT NULL,
ADD COLUMN     "last_login_at" TIMESTAMPTZ(6),
ADD COLUMN     "specialty" VARCHAR(150),
ADD COLUMN     "username" VARCHAR(100) NOT NULL,
ALTER COLUMN "role" SET DEFAULT 'USER';

-- DropEnum
DROP TYPE "ai_job_file_role";

-- DropEnum
DROP TYPE "comment_type";

-- DropEnum
DROP TYPE "notification_status";

-- DropEnum
DROP TYPE "program_level_type";

-- CreateTable
CREATE TABLE "program_level_configs" (
    "level_id" SERIAL NOT NULL,
    "level_code" VARCHAR(40) NOT NULL,
    "level_label" VARCHAR(150) NOT NULL,
    "passes_two_thirds_rule" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "program_level_configs_pkey" PRIMARY KEY ("level_id")
);

-- CreateTable
CREATE TABLE "hero_banners" (
    "banner_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "alt_text" VARCHAR(255),
    "image_url" TEXT NOT NULL,
    "storage_key" VARCHAR(500),
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "updated_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "hero_banners_pkey" PRIMARY KEY ("banner_id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "setting_key" VARCHAR(100) NOT NULL,
    "setting_value" JSONB NOT NULL,
    "description" VARCHAR(255),
    "updated_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("setting_key")
);

-- CreateTable
CREATE TABLE "review_round_files" (
    "review_round_file_id" UUID NOT NULL,
    "review_round_id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_round_files_pkey" PRIMARY KEY ("review_round_file_id")
);

-- CreateTable
CREATE TABLE "notification_deliveries" (
    "delivery_id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "channel" "notification_channel" NOT NULL DEFAULT 'EMAIL',
    "recipient_email" VARCHAR(255) NOT NULL,
    "status" "delivery_status" NOT NULL DEFAULT 'PENDING',
    "sent_at" TIMESTAMPTZ(6),
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "error_message" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_deliveries_pkey" PRIMARY KEY ("delivery_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "program_level_configs_level_code_key" ON "program_level_configs"("level_code");

-- CreateIndex
CREATE UNIQUE INDEX "review_round_files_review_round_id_version_id_key" ON "review_round_files"("review_round_id", "version_id");

-- CreateIndex
CREATE UNIQUE INDEX "file_versions_file_id_version_number_file_index_key" ON "file_versions"("file_id", "version_number", "file_index");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_user_id_event_key_key" ON "notifications"("user_id", "event_key");

-- CreateIndex
CREATE UNIQUE INDEX "project_types_type_code_key" ON "project_types"("type_code");

-- CreateIndex
CREATE UNIQUE INDEX "users_employee_id_key" ON "users"("employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- AddForeignKey
ALTER TABLE "hero_banners" ADD CONSTRAINT "hero_banners_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_settings" ADD CONSTRAINT "system_settings_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_cycles" ADD CONSTRAINT "project_cycles_final_program_level_fkey" FOREIGN KEY ("final_program_level") REFERENCES "program_level_configs"("level_code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_cycles" ADD CONSTRAINT "project_cycles_approved_review_round_id_fkey" FOREIGN KEY ("approved_review_round_id") REFERENCES "review_rounds"("review_round_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_cycles" ADD CONSTRAINT "project_cycles_final_version_id_fkey" FOREIGN KEY ("final_version_id") REFERENCES "file_versions"("version_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_cycles" ADD CONSTRAINT "project_cycles_contest_submitted_by_fkey" FOREIGN KEY ("contest_submitted_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_criteria" ADD CONSTRAINT "evaluation_criteria_parent_criterion_id_fkey" FOREIGN KEY ("parent_criterion_id") REFERENCES "evaluation_criteria"("criterion_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_rounds" ADD CONSTRAINT "review_rounds_final_program_level_fkey" FOREIGN KEY ("final_program_level") REFERENCES "program_level_configs"("level_code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_round_files" ADD CONSTRAINT "review_round_files_review_round_id_fkey" FOREIGN KEY ("review_round_id") REFERENCES "review_rounds"("review_round_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_round_files" ADD CONSTRAINT "review_round_files_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "file_versions"("version_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_assessed_level_fkey" FOREIGN KEY ("assessed_level") REFERENCES "program_level_configs"("level_code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_comments" ADD CONSTRAINT "review_comments_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "file_versions"("version_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_processing_jobs" ADD CONSTRAINT "ai_processing_jobs_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_job_files" ADD CONSTRAINT "ai_job_files_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "file_versions"("version_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_histories" ADD CONSTRAINT "status_histories_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("notification_id") ON DELETE CASCADE ON UPDATE CASCADE;

