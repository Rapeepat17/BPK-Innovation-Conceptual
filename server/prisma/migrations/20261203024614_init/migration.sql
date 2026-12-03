-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('INNOVATOR', 'TEAM_MEMBER', 'REVIEWER', 'ADMIN');

-- CreateEnum
CREATE TYPE "project_source_type" AS ENUM ('NEW', 'CONTINUATION', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "project_stage" AS ENUM ('PLAN', 'DO', 'STUDY', 'CLOSED');

-- CreateEnum
CREATE TYPE "cycle_status" AS ENUM ('DRAFT', 'IN_PROGRESS', 'PENDING_REVIEW', 'REVISION_REQUIRED', 'APPROVED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ai_processing_status" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "program_level_type" AS ENUM ('DEPARTMENT', 'HOSPITAL', 'CONTEST');

-- CreateEnum
CREATE TYPE "contest_decision" AS ENUM ('PENDING', 'ELIGIBLE', 'NOT_ELIGIBLE', 'SELECTED');

-- CreateEnum
CREATE TYPE "file_stage" AS ENUM ('PLAN', 'DO', 'STUDY', 'CLOSED');

-- CreateEnum
CREATE TYPE "storage_provider" AS ENUM ('LOCAL', 'MINIO', 'S3', 'GCS');

-- CreateEnum
CREATE TYPE "file_type" AS ENUM ('PDF', 'DOCX', 'XLSX', 'PPTX', 'IMAGE', 'VIDEO', 'OTHER');

-- CreateEnum
CREATE TYPE "review_stage" AS ENUM ('PLAN', 'DO', 'STUDY', 'FINAL');

-- CreateEnum
CREATE TYPE "review_round_status" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "review_decision" AS ENUM ('QUALIFIED', 'NOT_QUALIFIED', 'REVISION_REQUIRED');

-- CreateEnum
CREATE TYPE "comment_type" AS ENUM ('GENERAL', 'STRENGTH', 'SUGGESTION', 'REVISION_NOTE');

-- CreateEnum
CREATE TYPE "ai_job_type" AS ENUM ('SUMMARY', 'EXTRACT_TEXT', 'EVALUATE_DRAFT');

-- CreateEnum
CREATE TYPE "ai_job_file_role" AS ENUM ('PRIMARY', 'SUPPORTING', 'REFERENCE');

-- CreateEnum
CREATE TYPE "notification_channel" AS ENUM ('IN_APP', 'EMAIL');

-- CreateEnum
CREATE TYPE "notification_status" AS ENUM ('PENDING', 'SENT', 'FAILED', 'READ');

-- CreateEnum
CREATE TYPE "audit_action" AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'UPLOAD', 'REVIEW', 'STAGE_CHANGE');

-- CreateTable
CREATE TABLE "departments" (
    "department_id" SERIAL NOT NULL,
    "department_name" VARCHAR(150) NOT NULL,
    "department_code" VARCHAR(30) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("department_id")
);

-- CreateTable
CREATE TABLE "project_types" (
    "project_type_id" SERIAL NOT NULL,
    "type_name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_types_pkey" PRIMARY KEY ("project_type_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" UUID NOT NULL,
    "department_id" INTEGER NOT NULL,
    "full_name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(30),
    "role" "user_role" NOT NULL DEFAULT 'INNOVATOR',
    "position" VARCHAR(150),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "projects" (
    "project_id" UUID NOT NULL,
    "project_type_id" INTEGER NOT NULL,
    "department_id" INTEGER NOT NULL,
    "owner_id" UUID NOT NULL,
    "project_code" VARCHAR(50) NOT NULL,
    "project_name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "source_type" "project_source_type" NOT NULL DEFAULT 'NEW',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("project_id")
);

-- CreateTable
CREATE TABLE "project_cycles" (
    "cycle_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "cycle_number" INTEGER NOT NULL DEFAULT 1,
    "current_stage" "project_stage" NOT NULL DEFAULT 'PLAN',
    "cycle_status" "cycle_status" NOT NULL DEFAULT 'DRAFT',
    "plan_summary" TEXT,
    "ai_status" "ai_processing_status" NOT NULL DEFAULT 'PENDING',
    "final_program_level" "program_level_type",
    "contest_eligible" BOOLEAN NOT NULL DEFAULT false,
    "contest_decision" "contest_decision" NOT NULL DEFAULT 'PENDING',
    "started_at" TIMESTAMPTZ(6),
    "closed_at" TIMESTAMPTZ(6),
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "project_cycles_pkey" PRIMARY KEY ("cycle_id")
);

-- CreateTable
CREATE TABLE "project_members" (
    "project_member_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "user_id" UUID,
    "member_name" VARCHAR(200) NOT NULL,
    "member_position" VARCHAR(150),
    "member_department" VARCHAR(150),
    "is_leader" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_members_pkey" PRIMARY KEY ("project_member_id")
);

-- CreateTable
CREATE TABLE "cycle_working_teams" (
    "cycle_working_team_id" UUID NOT NULL,
    "cycle_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "assigned_by" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "cycle_working_teams_pkey" PRIMARY KEY ("cycle_working_team_id")
);

-- CreateTable
CREATE TABLE "project_files" (
    "file_id" UUID NOT NULL,
    "cycle_id" UUID NOT NULL,
    "file_stage" "file_stage" NOT NULL,
    "document_name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_files_pkey" PRIMARY KEY ("file_id")
);

-- CreateTable
CREATE TABLE "file_versions" (
    "version_id" UUID NOT NULL,
    "file_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL DEFAULT 1,
    "file_name" VARCHAR(255) NOT NULL,
    "stored_file_name" VARCHAR(255) NOT NULL,
    "storage_provider" "storage_provider" NOT NULL DEFAULT 'LOCAL',
    "storage_container" VARCHAR(255),
    "storage_key" TEXT NOT NULL,
    "storage_url" TEXT,
    "file_type" "file_type" NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "file_size" BIGINT NOT NULL,
    "checksum_sha256" VARCHAR(64),
    "uploaded_by" UUID NOT NULL,
    "upload_note" TEXT,
    "is_latest" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "file_versions_pkey" PRIMARY KEY ("version_id")
);

-- CreateTable
CREATE TABLE "evaluation_criteria" (
    "criterion_id" SERIAL NOT NULL,
    "criterion_code" VARCHAR(50) NOT NULL,
    "criterion_name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "max_score" DECIMAL(6,2) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluation_criteria_pkey" PRIMARY KEY ("criterion_id")
);

-- CreateTable
CREATE TABLE "review_rounds" (
    "review_round_id" UUID NOT NULL,
    "cycle_id" UUID NOT NULL,
    "version_id" UUID,
    "review_stage" "review_stage" NOT NULL,
    "round_number" INTEGER NOT NULL DEFAULT 1,
    "reviewer_count" INTEGER NOT NULL DEFAULT 0,
    "required_qualified_count" INTEGER NOT NULL DEFAULT 1,
    "qualified_count" INTEGER NOT NULL DEFAULT 0,
    "final_program_level" "program_level_type",
    "contest_eligible" BOOLEAN NOT NULL DEFAULT false,
    "status" "review_round_status" NOT NULL DEFAULT 'PENDING',
    "started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_rounds_pkey" PRIMARY KEY ("review_round_id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "review_id" UUID NOT NULL,
    "review_round_id" UUID NOT NULL,
    "reviewer_id" UUID NOT NULL,
    "decision" "review_decision",
    "assigned_level" "program_level_type",
    "total_score" DECIMAL(6,2),
    "overall_comment" TEXT,
    "reviewed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "review_scores" (
    "score_id" UUID NOT NULL,
    "review_id" UUID NOT NULL,
    "criterion_id" INTEGER NOT NULL,
    "score" DECIMAL(6,2) NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_scores_pkey" PRIMARY KEY ("score_id")
);

-- CreateTable
CREATE TABLE "review_comments" (
    "comment_id" UUID NOT NULL,
    "review_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "comment_type" "comment_type" NOT NULL DEFAULT 'GENERAL',
    "comment_text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "review_comments_pkey" PRIMARY KEY ("comment_id")
);

-- CreateTable
CREATE TABLE "review_attachments" (
    "attachment_id" UUID NOT NULL,
    "review_id" UUID NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "stored_file_name" VARCHAR(255) NOT NULL,
    "storage_provider" "storage_provider" NOT NULL DEFAULT 'LOCAL',
    "storage_container" VARCHAR(255),
    "storage_key" TEXT NOT NULL,
    "storage_url" TEXT,
    "file_type" "file_type" NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "file_size" BIGINT NOT NULL,
    "checksum_sha256" VARCHAR(64),
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_attachments_pkey" PRIMARY KEY ("attachment_id")
);

-- CreateTable
CREATE TABLE "ai_processing_jobs" (
    "ai_job_id" UUID NOT NULL,
    "cycle_id" UUID NOT NULL,
    "job_type" "ai_job_type" NOT NULL,
    "status" "ai_processing_status" NOT NULL DEFAULT 'PENDING',
    "result_summary" TEXT,
    "extracted_data" JSONB,
    "error_message" TEXT,
    "started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_processing_jobs_pkey" PRIMARY KEY ("ai_job_id")
);

-- CreateTable
CREATE TABLE "ai_job_files" (
    "ai_job_file_id" UUID NOT NULL,
    "ai_job_id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "file_role" "ai_job_file_role" NOT NULL DEFAULT 'PRIMARY',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_job_files_pkey" PRIMARY KEY ("ai_job_file_id")
);

-- CreateTable
CREATE TABLE "status_histories" (
    "status_history_id" UUID NOT NULL,
    "cycle_id" UUID NOT NULL,
    "changed_by" UUID NOT NULL,
    "old_stage" "project_stage",
    "new_stage" "project_stage" NOT NULL,
    "old_status" "cycle_status",
    "new_status" "cycle_status" NOT NULL,
    "change_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "status_histories_pkey" PRIMARY KEY ("status_history_id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "notification_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "cycle_id" UUID,
    "channel" "notification_channel" NOT NULL DEFAULT 'IN_APP',
    "status" "notification_status" NOT NULL DEFAULT 'PENDING',
    "subject" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "recipient_email" VARCHAR(255),
    "sent_at" TIMESTAMPTZ(6),
    "error_message" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "audit_log_id" UUID NOT NULL,
    "user_id" UUID,
    "action" "audit_action" NOT NULL,
    "entity_type" VARCHAR(100) NOT NULL,
    "entity_id" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "ip_address" VARCHAR(50),
    "user_agent" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("audit_log_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "departments_department_code_key" ON "departments"("department_code");

-- CreateIndex
CREATE UNIQUE INDEX "project_types_type_name_key" ON "project_types"("type_name");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "projects_project_code_key" ON "projects"("project_code");

-- CreateIndex
CREATE UNIQUE INDEX "project_cycles_project_id_cycle_number_key" ON "project_cycles"("project_id", "cycle_number");

-- CreateIndex
CREATE UNIQUE INDEX "cycle_working_teams_cycle_id_user_id_key" ON "cycle_working_teams"("cycle_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "file_versions_file_id_version_number_key" ON "file_versions"("file_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "evaluation_criteria_criterion_code_key" ON "evaluation_criteria"("criterion_code");

-- CreateIndex
CREATE UNIQUE INDEX "review_rounds_cycle_id_review_stage_round_number_key" ON "review_rounds"("cycle_id", "review_stage", "round_number");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_review_round_id_reviewer_id_key" ON "reviews"("review_round_id", "reviewer_id");

-- CreateIndex
CREATE UNIQUE INDEX "review_scores_review_id_criterion_id_key" ON "review_scores"("review_id", "criterion_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_job_files_ai_job_id_version_id_key" ON "ai_job_files"("ai_job_id", "version_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_project_type_id_fkey" FOREIGN KEY ("project_type_id") REFERENCES "project_types"("project_type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_cycles" ADD CONSTRAINT "project_cycles_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_working_teams" ADD CONSTRAINT "cycle_working_teams_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_working_teams" ADD CONSTRAINT "cycle_working_teams_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_working_teams" ADD CONSTRAINT "cycle_working_teams_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_files" ADD CONSTRAINT "project_files_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_versions" ADD CONSTRAINT "file_versions_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "project_files"("file_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_versions" ADD CONSTRAINT "file_versions_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_rounds" ADD CONSTRAINT "review_rounds_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_rounds" ADD CONSTRAINT "review_rounds_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "file_versions"("version_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_review_round_id_fkey" FOREIGN KEY ("review_round_id") REFERENCES "review_rounds"("review_round_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_scores" ADD CONSTRAINT "review_scores_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("review_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_scores" ADD CONSTRAINT "review_scores_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "evaluation_criteria"("criterion_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_comments" ADD CONSTRAINT "review_comments_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("review_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_comments" ADD CONSTRAINT "review_comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_attachments" ADD CONSTRAINT "review_attachments_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("review_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_attachments" ADD CONSTRAINT "review_attachments_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_processing_jobs" ADD CONSTRAINT "ai_processing_jobs_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_job_files" ADD CONSTRAINT "ai_job_files_ai_job_id_fkey" FOREIGN KEY ("ai_job_id") REFERENCES "ai_processing_jobs"("ai_job_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_job_files" ADD CONSTRAINT "ai_job_files_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "file_versions"("version_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_histories" ADD CONSTRAINT "status_histories_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_histories" ADD CONSTRAINT "status_histories_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "project_cycles"("cycle_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
