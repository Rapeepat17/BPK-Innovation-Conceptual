-- Sync drifted schema columns & foreign key (idempotent for both fresh and existing DBs)
ALTER TABLE "project_cycles"
ADD COLUMN IF NOT EXISTS "recommended_contests" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "reviews"
ADD COLUMN IF NOT EXISTS "assessed_project_type_id" INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'reviews_assessed_project_type_id_fkey'
  ) THEN
    ALTER TABLE "reviews"
    ADD CONSTRAINT "reviews_assessed_project_type_id_fkey"
    FOREIGN KEY ("assessed_project_type_id")
    REFERENCES "project_types"("project_type_id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
  END IF;
END $$;

-- Add performance & foreign-key indexes across core tables
CREATE INDEX IF NOT EXISTS "users_department_id_idx" ON "users"("department_id");
CREATE INDEX IF NOT EXISTS "users_role_is_active_idx" ON "users"("role", "is_active");

CREATE INDEX IF NOT EXISTS "projects_owner_id_idx" ON "projects"("owner_id");
CREATE INDEX IF NOT EXISTS "projects_department_id_idx" ON "projects"("department_id");
CREATE INDEX IF NOT EXISTS "projects_project_type_id_idx" ON "projects"("project_type_id");
CREATE INDEX IF NOT EXISTS "projects_is_active_updated_at_idx" ON "projects"("is_active", "updated_at");
CREATE INDEX IF NOT EXISTS "projects_is_active_created_at_idx" ON "projects"("is_active", "created_at");

CREATE INDEX IF NOT EXISTS "project_cycles_current_stage_cycle_status_idx" ON "project_cycles"("current_stage", "cycle_status");
CREATE INDEX IF NOT EXISTS "project_cycles_fiscal_year_idx" ON "project_cycles"("fiscal_year");
CREATE INDEX IF NOT EXISTS "project_cycles_final_program_level_idx" ON "project_cycles"("final_program_level");
CREATE INDEX IF NOT EXISTS "project_cycles_approved_review_round_id_idx" ON "project_cycles"("approved_review_round_id");
CREATE INDEX IF NOT EXISTS "project_cycles_final_version_id_idx" ON "project_cycles"("final_version_id");
CREATE INDEX IF NOT EXISTS "project_cycles_contest_submitted_by_idx" ON "project_cycles"("contest_submitted_by");

CREATE INDEX IF NOT EXISTS "project_members_project_id_idx" ON "project_members"("project_id");
CREATE INDEX IF NOT EXISTS "project_members_user_id_idx" ON "project_members"("user_id");
CREATE INDEX IF NOT EXISTS "project_members_member_employee_id_idx" ON "project_members"("member_employee_id");

CREATE INDEX IF NOT EXISTS "cycle_working_teams_user_id_is_active_assigned_at_idx" ON "cycle_working_teams"("user_id", "is_active", "assigned_at");
CREATE INDEX IF NOT EXISTS "cycle_working_teams_assigned_by_idx" ON "cycle_working_teams"("assigned_by");

CREATE INDEX IF NOT EXISTS "project_files_cycle_id_is_active_file_stage_idx" ON "project_files"("cycle_id", "is_active", "file_stage");

CREATE INDEX IF NOT EXISTS "file_versions_file_id_is_latest_idx" ON "file_versions"("file_id", "is_latest");
CREATE INDEX IF NOT EXISTS "file_versions_uploaded_by_idx" ON "file_versions"("uploaded_by");
CREATE INDEX IF NOT EXISTS "file_versions_uploaded_at_idx" ON "file_versions"("uploaded_at");

CREATE INDEX IF NOT EXISTS "review_rounds_cycle_id_created_at_idx" ON "review_rounds"("cycle_id", "created_at");
CREATE INDEX IF NOT EXISTS "review_rounds_final_program_level_idx" ON "review_rounds"("final_program_level");

CREATE INDEX IF NOT EXISTS "review_round_files_version_id_idx" ON "review_round_files"("version_id");

CREATE INDEX IF NOT EXISTS "reviews_reviewer_id_review_status_reviewed_at_idx" ON "reviews"("reviewer_id", "review_status", "reviewed_at");
CREATE INDEX IF NOT EXISTS "reviews_assessed_level_idx" ON "reviews"("assessed_level");
CREATE INDEX IF NOT EXISTS "reviews_assessed_project_type_id_idx" ON "reviews"("assessed_project_type_id");

CREATE INDEX IF NOT EXISTS "review_scores_criterion_id_idx" ON "review_scores"("criterion_id");

CREATE INDEX IF NOT EXISTS "review_comments_review_id_idx" ON "review_comments"("review_id");
CREATE INDEX IF NOT EXISTS "review_comments_user_id_idx" ON "review_comments"("user_id");
CREATE INDEX IF NOT EXISTS "review_comments_version_id_idx" ON "review_comments"("version_id");

CREATE INDEX IF NOT EXISTS "review_attachments_review_id_idx" ON "review_attachments"("review_id");
CREATE INDEX IF NOT EXISTS "review_attachments_uploaded_by_idx" ON "review_attachments"("uploaded_by");
CREATE INDEX IF NOT EXISTS "review_attachments_uploaded_at_idx" ON "review_attachments"("uploaded_at");

CREATE INDEX IF NOT EXISTS "ai_processing_jobs_cycle_id_status_created_at_idx" ON "ai_processing_jobs"("cycle_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "ai_processing_jobs_requested_by_idx" ON "ai_processing_jobs"("requested_by");

CREATE INDEX IF NOT EXISTS "ai_job_files_ai_job_id_idx" ON "ai_job_files"("ai_job_id");
CREATE INDEX IF NOT EXISTS "ai_job_files_version_id_idx" ON "ai_job_files"("version_id");

CREATE INDEX IF NOT EXISTS "status_histories_cycle_id_created_at_idx" ON "status_histories"("cycle_id", "created_at");
CREATE INDEX IF NOT EXISTS "status_histories_changed_by_idx" ON "status_histories"("changed_by");

CREATE INDEX IF NOT EXISTS "notifications_user_id_is_read_created_at_idx" ON "notifications"("user_id", "is_read", "created_at");
CREATE INDEX IF NOT EXISTS "notifications_cycle_id_idx" ON "notifications"("cycle_id");

CREATE INDEX IF NOT EXISTS "notification_deliveries_notification_id_idx" ON "notification_deliveries"("notification_id");
CREATE INDEX IF NOT EXISTS "notification_deliveries_status_created_at_idx" ON "notification_deliveries"("status", "created_at");

CREATE INDEX IF NOT EXISTS "audit_logs_user_id_idx" ON "audit_logs"("user_id");
CREATE INDEX IF NOT EXISTS "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "audit_logs_created_at_idx" ON "audit_logs"("created_at");
CREATE INDEX IF NOT EXISTS "audit_logs_category_idx" ON "audit_logs"("category");
