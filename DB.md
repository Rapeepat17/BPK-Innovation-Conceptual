**1. departments — ข้อมูลหน่วยงาน**

| **คอลัมน์**                | **ชนิดข้อมูล**  | **รายละเอียด**        |
| ------------------------ | ------------ | -------------------- |
| department_id (PK)       | Int          | รหัสหน่วยงาน           |
| department_name          | VARCHAR(150) | ชื่อหน่วยงาน            |
| department_code (Unique) | VARCHAR(30)  | รหัสหน่วยงาน           |
| description              | TEXT         | รายละเอียด (Nullable) |
| sort_order               | Int          | ลำดับการแสดงผล        |
| is_active                | Boolean      | สถานะการใช้งาน        |
| created_at               | Timestamp    | วันที่สร้าง              |
| updated_at               | Timestamp    | วันที่แก้ไข              |



**2. project_types — ประเภทผลงาน**

| **คอลัมน์**            | **ชนิดข้อมูล**  | **รายละเอียด**          |
| -------------------- | ------------ | ---------------------- |
| project_type_id (PK) | Int          | รหัสประเภทผลงาน         |
| type_code (Unique)   | VARCHAR(30)  | รหัสประเภท เช่น CQI, R2R |
| type_name            | VARCHAR(150) | ชื่อประเภทผลงาน          |
| description          | TEXT         | รายละเอียด (Nullable)   |
| sort_order           | Int          | ลำดับการแสดงผล          |
| is_active            | Boolean      | สถานะการใช้งาน          |
| created_at           | Timestamp    | วันที่สร้าง                |
| updated_at           | Timestamp    | วันที่แก้ไข                |



**3. users — ข้อมูลผู้ใช้งาน**

| **คอลัมน์**            | **ชนิดข้อมูล**  | **รายละเอียด**               |
| -------------------- | ------------ | --------------------------- |
| user_id (PK)         | UUID         | รหัสผู้ใช้                      |
| department_id (FK)   | Int          | หน่วยงาน                     |
| employee_id (Unique) | VARCHAR(10)  | รหัสพนักงาน                   |
| username (Unique)    | VARCHAR(100) | ชื่อเข้าสู่ระบบ                  |
| full_name            | VARCHAR(200) | ชื่อ-นามสกุล                   |
| email (Unique)       | VARCHAR(255) | อีเมล                        |
| password_hash        | VARCHAR(255) | รหัสผ่านที่เข้ารหัสแล้ว            |
| phone                | VARCHAR(30)  | เบอร์โทรศัพท์ (Nullable)       |
| role                 | ENUM         | USER / ADMIN / WORKING_TEAM |
| position             | VARCHAR(150) | ตำแหน่ง (Nullable)           |
| specialty            | VARCHAR(150) | ความเชี่ยวชาญ (Nullable)      |
| is_active            | Boolean      | สถานะบัญชี                    |
| last_login_at        | Timestamp    | เข้าสู่ระบบล่าสุด (Nullable)     |
| created_at           | Timestamp    | วันที่สร้าง                     |
| updated_at           | Timestamp    | วันที่แก้ไข                     |



**4. projects — ข้อมูลโครงการหลัก**

| คอลัมน์                 | ชนิดข้อมูล      | รายละเอียด                     |
| --------------------- | ------------ | ----------------------------- |
| project_id (PK)       | UUID         | รหัสโครงการ                    |
| project_type_id (FK)  | Int          | ประเภทผลงาน                   |
| owner_id (FK)         | UUID         | เจ้าของโครงการ                 |
| department_id (FK)    | Int          | หน่วยงานเจ้าของโครงการ          |
| project_code (Unique) | VARCHAR(50)  | รหัสโครงการ                    |
| project_name          | VARCHAR(255) | ชื่อโครงการ                     |
| description           | TEXT         | รายละเอียดโครงการ (Nullable)   |
| source_type           | ENUM         | NEW / CONTINUATION / EXTERNAL |
| objectives            | TEXT         | วัตถุประสงค์ (Nullable)          |
| expected_outcomes     | TEXT         | ผลที่คาดว่าจะได้รับ (Nullable)     |
| contact_phone         | VARCHAR(50)  | เบอร์ติดต่อโครงการ (Nullable)    |
| is_active             | Boolean      | สถานะการใช้งาน                 |
| created_at            | Timestamp    | วันที่สร้าง                       |
| updated_at            | Timestamp    | วันที่แก้ไข                       |



**5. project_cycles — รอบการดำเนินงาน**

| คอลัมน์                         | ชนิดข้อมูล     | รายละเอียด                                                                                                   |
| ----------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| cycle_id (PK)                 | UUID        | รหัส Cycle                                                                                                   |
| project_id (FK)               | UUID        | โครงการที่เกี่ยวข้อง                                                                                             |
| cycle_number                  | Int         | ลำดับรอบ                                                                                                     |
| current_stage                 | ENUM        | PLAN / DO / STUDY / CLOSED                                                                                  |
| cycle_status                  | ENUM        | DRAFT / IN_PROGRESS / PENDING_REVIEW / REVISION_REQUIRED / APPROVED / CLOSED / ARCHIVED                     |
| fiscal_year                   | Int         | ปีงบประมาณ                                                                                                   |
| plan_summary                  | TEXT        | สรุปแผนจาก AI (Nullable)                                                                                     |
| abstract_text                 | TEXT        | บทคัดย่อต้นฉบับ (Nullable)                                                                                      |
| ai_confirmed_at               | Timestamp   | เวลายืนยันข้อมูล AI (Nullable)                                                                                  |
| final_program_level           | VARCHAR(40) | รหัสระดับผลงานสุดท้าย อ้างอิง `program_level_configs.level_code` (Nullable)                                       |
| contest_eligible              | Boolean     | มีสิทธิ์ส่งประกวดหรือไม่                                                                                           |
| contest_decision              | ENUM        | PENDING / WILL_SUBMIT / WILL_NOT_SUBMIT                                                                     |
| approved_review_round_id (FK) | UUID        | รอบตรวจที่ได้รับอนุมัติ (Nullable, ON DELETE SET NULL)                                                             |
| is_substantive_change         | Boolean     | มีการเปลี่ยนแปลงสาระสำคัญหรือไม่                                                                                  |
| final_change_note             | TEXT        | รายละเอียดการเปลี่ยนแปลง (Nullable)                                                                            |
| abstract_source               | ENUM        | ORIGINAL / EDITED                                                                                           |
| final_abstract_text           | TEXT        | บทคัดย่อฉบับสุดท้าย (Nullable)                                                                                   |
| final_version_id (FK)         | UUID        | อ้างอิงรหัส Version ของไฟล์ผลงานฉบับสุดท้ายที่ผ่านการประเมินและกำหนดเมื่อเข้าสู่ขั้นตอน CLOSED (Nullable, ON DELETE SET NULL) |
| contest_submitted_at          | Timestamp   | เวลาส่งประกวด (Nullable)                                                                                     |
| contest_submitted_by (FK)     | UUID        | ผู้ส่งประกวด (Nullable)                                                                                        |
| contest_note                  | TEXT        | หมายเหตุการส่งประกวด (Nullable)                                                                               |
| started_at                    | Timestamp   | วันเริ่ม Cycle (Nullable)                                                                                      |
| closed_at                     | Timestamp   | วันปิด Cycle (Nullable)                                                                                       |
| archived_at                   | Timestamp   | วันจัดเก็บ (Nullable)                                                                                          |
| created_at                    | Timestamp   | วันที่สร้าง                                                                                                     |
| updated_at                    | Timestamp   | วันที่แก้ไข                                                                                                     |



**6. project_members — สมาชิกโครงการ**

| คอลัมน์                  | ชนิดข้อมูล      | รายละเอียด            |
| ---------------------- | ------------ | -------------------- |
| project_member_id (PK) | UUID         | รหัสสมาชิกโครงการ      |
| project_id (FK)        | UUID         | รหัสโครงการ           |
| user_id (FK)           | UUID         | บัญชีผู้ใช้ (Nullable)    |
| member_employee_id     | VARCHAR(10)  | รหัสพนักงาน (Nullable) |
| member_name            | VARCHAR(200) | ชื่อสมาชิก              |
| member_position        | VARCHAR(150) | ตำแหน่ง (Nullable)    |
| member_department      | VARCHAR(150) | หน่วยงาน (Nullable)   |
| is_leader              | Boolean      | เป็นหัวหน้าโครงการหรือไม่ |
| sort_order             | Int          | ลำดับสมาชิก            |
| created_at             | Timestamp    | วันที่สร้าง              |



**7. cycle_working_teams — ทีมผู้ตรวจประจำ Cycle**

| คอลัมน์                      | ชนิดข้อมูล   | รายละเอียด       |
| -------------------------- | --------- | --------------- |
| cycle_working_team_id (PK) | UUID      | รหัสการมอบหมาย   |
| cycle_id (FK)              | UUID      | Cycle ที่รับผิดชอบ  |
| user_id (FK)               | UUID      | ผู้ตรวจ           |
| assigned_by (FK)           | UUID      | ผู้มอบหมาย        |
| assigned_at                | Timestamp | วันที่มอบหมาย      |
| is_active                  | Boolean   | สถานะการมอบหมาย |



**8. project_files — ข้อมูลไฟล์หลัก**

| คอลัมน์         | ชนิดข้อมูล      | รายละเอียด                  |
| ------------- | ------------ | -------------------------- |
| file_id (PK)  | UUID         | รหัสไฟล์หลัก                  |
| cycle_id (FK) | UUID         | Cycle ที่เกี่ยวข้อง             |
| file_stage    | ENUM         | PLAN / DO / STUDY / CLOSED |
| document_name | VARCHAR(255) | ชื่อเอกสาร                   |
| description   | TEXT         | คำอธิบาย (Nullable)         |
| is_active     | Boolean      | สถานะการใช้งาน              |
| created_at    | Timestamp    | วันที่สร้าง                    |



**9. file_versions — ประวัติ Version ของไฟล์**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด                  |
| -------------------- | ------------ | -------------------------- |
| version_id (PK)      | UUID         | รหัส Version                |
| file_id (FK)         | UUID         | ไฟล์หลัก                     |
| version_number       | VARCHAR(30)  | เลข Version (เช่น 1.0, 1.1) |
| file_index           | Int          | ลำดับไฟล์ใน Version          |
| version_label        | VARCHAR(50)  | ชื่อ Version เช่น Result v1.1 |
| file_name            | VARCHAR(255) | ชื่อไฟล์ต้นฉบับ                 |
| stored_file_name     | VARCHAR(255) | ชื่อไฟล์ที่จัดเก็บ                |
| storage_provider     | ENUM         | LOCAL / MINIO / S3 / GCS   |
| storage_container    | VARCHAR(255) | Container (Nullable)       |
| storage_key          | TEXT         | ตำแหน่งไฟล์                  |
| storage_url          | TEXT         | URL ไฟล์ (Nullable)         |
| file_type            | ENUM         | PDF / PPT / PPTX           |
| mime_type            | VARCHAR(150) | MIME Type                  |
| file_size            | BigInt       | ขนาดไฟล์                    |
| checksum_sha256      | VARCHAR(64)  | ค่า Checksum (Nullable)     |
| uploaded_by (FK)     | UUID         | ผู้อัปโหลด                    |
| upload_note          | TEXT         | หมายเหตุ (Nullable)         |
| is_latest            | Boolean      | เป็น Version ล่าสุดหรือไม่      |
| is_final_deliverable | Boolean      | เป็นไฟล์ผลงานฉบับสุดท้ายหรือไม่   |
| uploaded_at          | Timestamp    | วันที่อัปโหลด                  |



**10. evaluation_criteria — เกณฑ์การประเมิน**

| คอลัมน์                    | ชนิดข้อมูล      | รายละเอียด                |
| ------------------------ | ------------ | ------------------------ |
| criterion_id (PK)        | Int          | รหัสเกณฑ์                  |
| parent_criterion_id (FK) | Int          | เกณฑ์หลัก (Nullable)       |
| criterion_code (Unique)  | VARCHAR(50)  | รหัสเกณฑ์                  |
| criterion_name           | VARCHAR(150) | ชื่อเกณฑ์                   |
| description              | TEXT         | คำอธิบาย (Nullable)       |
| max_score                | Decimal(6,2) | คะแนนเต็ม                 |
| score_type               | ENUM         | NUMERIC / RATING         |
| rating_options           | JSONB        | ตัวเลือก Rating (Nullable) |
| sort_order               | Int          | ลำดับ                     |
| is_active                | Boolean      | สถานะการใช้งาน            |
| created_at               | Timestamp    | วันที่สร้าง                  |
| updated_at               | Timestamp    | วันที่แก้ไข                  |



**11. review_rounds — รอบการตรวจ**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด                                                        |
| -------------------- | ------------ | ---------------------------------------------------------------- |
| review_round_id (PK) | UUID         | รหัสรอบตรวจ                                                       |
| cycle_id (FK)        | UUID         | Cycle ที่ตรวจ                                                      |
| version_label        | VARCHAR(50)  | ชื่อชุด Version                                                     |
| review_stage         | ENUM         | PLAN / STUDY                                                     |
| round_number         | Int          | ลำดับรอบ                                                          |
| reviewer_count       | Int          | จำนวนผู้ตรวจ                                                       |
| required_count       | Int          | จำนวนผู้ตรวจที่ต้องผ่านเกณฑ์                                            |
| reviewed_count       | Int          | จำนวนผู้ตรวจที่ส่งผลแล้ว                                               |
| qualified_count      | Int          | จำนวนผู้ตรวจที่ผ่านเกณฑ์                                               |
| average_total_score  | Decimal(6,2) | คะแนนเฉลี่ย (Nullable)                                             |
| max_total_score      | Decimal(6,2) | คะแนนเต็ม (Nullable)                                              |
| final_program_level  | VARCHAR(40)  | รหัสระดับผลงาน อ้างอิง `program_level_configs.level_code` (Nullable) |
| contest_eligible     | Boolean      | ผ่านเกณฑ์ประกวดหรือไม่                                               |
| status               | ENUM         | PENDING / IN_PROGRESS / COMPLETED / CANCELLED                    |
| started_at           | Timestamp    | เวลาเริ่ม (Nullable)                                               |
| completed_at         | Timestamp    | เวลาสิ้นสุด (Nullable)                                              |
| created_at           | Timestamp    | วันที่สร้าง                                                          |



**12. reviews — ผลการตรวจของผู้ตรวจแต่ละคน**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด                                                               |
| -------------------- | ------------ | ----------------------------------------------------------------------- |
| review_id (PK)       | UUID         | รหัสการตรวจ                                                              |
| review_round_id (FK) | UUID         | รอบตรวจ                                                                 |
| reviewer_id (FK)     | UUID         | ผู้ตรวจ                                                                   |
| reviewer_role        | ENUM         | ADMIN / WORKING_TEAM                                                    |
| review_status        | ENUM         | PENDING / IN_PROGRESS / COMPLETED                                       |
| decision             | ENUM         | PASS / REVISION (Nullable)                                              |
| assessed_level       | VARCHAR(40)  | รหัสระดับผลงานที่ประเมิน อ้างอิง `program_level_configs.level_code` (Nullable) |
| total_score          | Decimal(6,2) | คะแนนรวม (Nullable)                                                     |
| max_total_score      | Decimal(6,2) | คะแนนเต็ม (Nullable)                                                     |
| overall_comment      | TEXT         | ความคิดเห็นโดยรวม (Nullable)                                              |
| started_at           | Timestamp    | เวลาเริ่มตรวจ (Nullable)                                                  |
| reviewed_at          | Timestamp    | เวลาส่งผลตรวจ (Nullable)                                                 |
| created_at           | Timestamp    | วันที่สร้าง                                                                 |
| updated_at           | Timestamp    | วันที่แก้ไข                                                                 |



**13. review_scores — คะแนนรายเกณฑ์**

| คอลัมน์                    | ชนิดข้อมูล      | รายละเอียด                |
| ------------------------ | ------------ | ------------------------ |
| score_id (PK)            | UUID         | รหัสคะแนน                 |
| review_id (FK)           | UUID         | การตรวจที่เกี่ยวข้อง          |
| criterion_id (FK)        | Int          | เกณฑ์ที่ประเมิน              |
| score                    | Decimal(6,2) | คะแนนที่ได้รับ (Nullable)    |
| rating_label             | VARCHAR(100) | ชื่อระดับ Rating (Nullable) |
| criterion_title_snapshot | VARCHAR(255) | ชื่อเกณฑ์ ณ วันที่ประเมิน       |
| max_score_snapshot       | Decimal(6,2) | คะแนนเต็ม ณ วันที่ประเมิน     |
| created_at               | Timestamp    | วันที่สร้าง                  |



**14. review_comments — ความคิดเห็นและข้อเสนอแนะ**

| คอลัมน์           | ชนิดข้อมูล     | รายละเอียด                    |
| --------------- | ----------- | ---------------------------- |
| comment_id (PK) | UUID        | รหัสความคิดเห็น                 |
| review_id (FK)  | UUID        | การตรวจที่เกี่ยวข้อง              |
| user_id (FK)    | UUID        | ผู้แสดงความคิดเห็น               |
| version_id (FK) | UUID        | Version ไฟล์ที่อ้างอิง (Nullable) |
| target_type     | ENUM        | GENERAL / PAGE / SLIDE       |
| target_number   | VARCHAR(50) | เลขหน้า/สไลด์ (Nullable)       |
| comment_text    | TEXT        | เนื้อหาความคิดเห็น               |
| sort_order      | Int         | ลำดับความคิดเห็น                |
| created_at      | Timestamp   | วันที่สร้าง                      |
| updated_at      | Timestamp   | วันที่แก้ไข                      |



**15. review_attachments — ไฟล์แนบการตรวจ**

| คอลัมน์              | ชนิดข้อมูล      | รายละเอียด                               |
| ------------------ | ------------ | --------------------------------------- |
| attachment_id (PK) | UUID         | รหัสไฟล์แนบ                               |
| review_id (FK)     | UUID         | การตรวจที่เกี่ยวข้อง                         |
| uploaded_by (FK)   | UUID         | ผู้แนบไฟล์                                 |
| file_name          | VARCHAR(255) | ชื่อไฟล์                                   |
| stored_file_name   | VARCHAR(255) | ชื่อไฟล์ที่จัดเก็บ                             |
| storage_provider   | ENUM         | LOCAL / MINIO / S3 / GCS                |
| storage_container  | VARCHAR(255) | Container (Nullable)                    |
| storage_key        | TEXT         | ตำแหน่งไฟล์                               |
| storage_url        | TEXT         | URL ไฟล์ (Nullable)                      |
| file_type          | ENUM         | PDF / PPT / PPTX / DOCX / IMAGE / OTHER |
| mime_type          | VARCHAR(150) | MIME Type                               |
| file_size          | BigInt       | ขนาดไฟล์                                 |
| checksum_sha256    | VARCHAR(64)  | Checksum (Nullable)                     |
| description        | TEXT         | คำอธิบาย (Nullable)                      |
| uploaded_at        | Timestamp    | วันที่อัปโหลด                               |



**16. ai_processing_jobs — งานประมวลผล AI**

| คอลัมน์             | ชนิดข้อมูล      | รายละเอียด                                 |
| ----------------- | ------------ | ----------------------------------------- |
| ai_job_id (PK)    | UUID         | รหัสงาน AI                                 |
| cycle_id (FK)     | UUID         | Cycle (Nullable)                          |
| requested_by (FK) | UUID         | ผู้ร้องขอ                                    |
| job_type          | ENUM         | SUMMARY / EXTRACT_TEXT / EVALUATE_DRAFT   |
| status            | ENUM         | PENDING / PROCESSING / COMPLETED / FAILED |
| result_summary    | TEXT         | ผลสรุป (Nullable)                          |
| extracted_data    | JSONB        | ข้อมูลที่สกัดได้ (Nullable)                     |
| error_message     | TEXT         | ข้อผิดพลาด (Nullable)                       |
| model_name        | VARCHAR(100) | ชื่อโมเดล AI (Nullable)                     |
| extraction_source | ENUM         | RULE_BASED / HYBRID / AI / CACHE          |
| missing_fields    | JSONB        | ฟิลด์ที่ไม่พบ (Nullable)                       |
| parse_ms          | Int          | เวลา Parse (Nullable)                     |
| rule_ms           | Int          | เวลา Rule Processing (Nullable)           |
| ai_ms             | Int          | เวลา AI Processing (Nullable)             |
| total_ms          | Int          | เวลารวม (Nullable)                        |
| pipeline_version  | VARCHAR(50)  | เวอร์ชัน Pipeline (Nullable)                |
| started_at        | Timestamp    | เวลาเริ่ม (Nullable)                        |
| completed_at      | Timestamp    | เวลาสิ้นสุด (Nullable)                       |
| created_at        | Timestamp    | วันที่สร้าง                                   |



**17. ai_job_files — ไฟล์ที่ใช้ประมวลผล AI**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด                               |
| -------------------- | ------------ | --------------------------------------- |
| ai_job_file_id (PK)  | UUID         | รหัสไฟล์ AI                               |
| ai_job_id (FK)       | UUID         | งาน AI                                  |
| version_id (FK)      | UUID         | Version (Nullable)                      |
| original_file_name   | VARCHAR(255) | ชื่อไฟล์ต้นฉบับ                              |
| file_checksum_sha256 | VARCHAR(64)  | Checksum (Nullable)                     |
| storage_provider     | ENUM         | LOCAL / MINIO / S3 / GCS                |
| storage_key          | TEXT         | ตำแหน่งไฟล์                               |
| file_type            | ENUM         | PDF / PPT / PPTX / DOCX / IMAGE / OTHER |
| file_size            | BigInt       | ขนาดไฟล์                                 |
| file_role            | VARCHAR(50)  | บทบาทไฟล์ (เช่น PRIMARY, SUPPORTING)      |
| created_at           | Timestamp    | วันที่สร้าง                                 |



**18. status_histories — ประวัติสถานะ**

| คอลัมน์                  | ชนิดข้อมูล      | รายละเอียด                                                                                          |
| ---------------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| status_history_id (PK) | UUID         | รหัสประวัติ                                                                                           |
| cycle_id (FK)          | UUID         | Cycle ที่เกี่ยวข้อง                                                                                     |
| changed_by (FK)        | UUID         | ผู้เปลี่ยนสถานะ (Nullable สำหรับ SYSTEM)                                                                |
| actor_role             | ENUM         | USER / ADMIN / WORKING_TEAM / SYSTEM                                                               |
| old_stage              | ENUM         | PLAN / DO / STUDY / CLOSED (Nullable)                                                              |
| new_stage              | ENUM         | PLAN / DO / STUDY / CLOSED                                                                         |
| old_status             | ENUM         | DRAFT / IN_PROGRESS / PENDING_REVIEW / REVISION_REQUIRED / APPROVED / CLOSED / ARCHIVED (Nullable) |
| new_status             | ENUM         | DRAFT / IN_PROGRESS / PENDING_REVIEW / REVISION_REQUIRED / APPROVED / CLOSED / ARCHIVED            |
| action_label           | VARCHAR(255) | ชื่อเหตุการณ์                                                                                          |
| change_reason          | TEXT         | เหตุผลการเปลี่ยนแปลง (Nullable)                                                                       |
| created_at             | Timestamp    | วันที่สร้าง                                                                                            |



**19. notifications — การแจ้งเตือนในเว็บไซต์**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด                   |
| -------------------- | ------------ | --------------------------- |
| notification_id (PK) | UUID         | รหัสแจ้งเตือน                  |
| user_id (FK)         | UUID         | ผู้รับแจ้งเตือน                  |
| cycle_id (FK)        | UUID         | Cycle ที่เกี่ยวข้อง (Nullable)   |
| event_key            | VARCHAR(180) | คีย์ป้องกันการแจ้งเตือนซ้ำ         |
| event_type           | VARCHAR(60)  | ประเภทเหตุการณ์               |
| recipient_role       | ENUM         | USER / ADMIN / WORKING_TEAM |
| subject              | VARCHAR(255) | หัวข้อ                        |
| message              | TEXT         | ข้อความ                      |
| is_read              | Boolean      | อ่านแล้วหรือไม่                 |
| read_at              | Timestamp    | เวลาอ่าน (Nullable)          |
| created_at           | Timestamp    | วันที่สร้าง                     |



**20. audit_logs — ประวัติการใช้งานระบบ**

| คอลัมน์               | ชนิดข้อมูล      | รายละเอียด                                                         |
| ------------------- | ------------ | ----------------------------------------------------------------- |
| audit_log_id (PK)   | UUID         | รหัสประวัติ                                                          |
| user_id (FK)        | UUID         | ผู้ใช้งาน (Nullable สำหรับ SYSTEM)                                    |
| action              | ENUM         | CREATE / UPDATE / DELETE / LOGIN / UPLOAD / REVIEW / STAGE_CHANGE |
| category            | ENUM         | AUTH / SUBMISSION / REVIEW / CONFIRM / ADMIN                      |
| sub_type            | VARCHAR(40)  | ประเภทย่อย (Nullable)                                              |
| entity_type         | VARCHAR(100) | ประเภทข้อมูลที่เกี่ยวข้อง                                                |
| entity_id           | VARCHAR(100) | รหัสข้อมูลที่เกี่ยวข้อง                                                   |
| actor_name_snapshot | VARCHAR(150) | ชื่อผู้กระทำ ณ เวลาบันทึก                                               |
| actor_role          | ENUM         | USER / ADMIN / WORKING_TEAM / SYSTEM                              |
| description         | TEXT         | รายละเอียด (Nullable)                                              |
| ip_address          | VARCHAR(50)  | IP Address (Nullable)                                             |
| user_agent          | TEXT         | ข้อมูล Browser (Nullable)                                           |
| created_at          | Timestamp    | วันที่สร้าง                                                           |



**21. program_level_configs — ตั้งค่าระดับผลงาน**

| คอลัมน์                  | ชนิดข้อมูล      | รายละเอียด            |
| ---------------------- | ------------ | -------------------- |
| level_id (PK)          | Int          | รหัสระดับ              |
| level_code (Unique)    | VARCHAR(40)  | รหัสระดับผลงาน         |
| level_label            | VARCHAR(150) | ชื่อระดับผลงาน          |
| passes_two_thirds_rule | Boolean      | ผ่านเกณฑ์ 2 ใน 3 หรือไม่ |
| sort_order             | Int          | ลำดับการแสดงผล        |
| is_active              | Boolean      | สถานะการใช้งาน        |
| updated_at             | Timestamp    | วันที่แก้ไข              |



**22. hero_banners — ภาพสไลด์หน้าแรก**

| คอลัมน์           | ชนิดข้อมูล      | รายละเอียด               |
| --------------- | ------------ | ----------------------- |
| banner_id (PK)  | UUID         | รหัส Banner              |
| title           | VARCHAR(255) | ชื่อ Banner               |
| alt_text        | VARCHAR(255) | คำอธิบายรูปภาพ (Nullable) |
| image_url       | TEXT         | URL รูปภาพ               |
| storage_key     | VARCHAR(500) | ตำแหน่งจัดเก็บ (Nullable)  |
| sort_order      | Int          | ลำดับการแสดงผล           |
| is_active       | Boolean      | สถานะการใช้งาน           |
| updated_by (FK) | UUID         | ผู้แก้ไข                   |
| created_at      | Timestamp    | วันที่สร้าง                 |
| updated_at      | Timestamp    | วันที่แก้ไข                 |



**23. system_settings — ตั้งค่าระบบ**

| คอลัมน์            | ชนิดข้อมูล      | รายละเอียด          |
| ---------------- | ------------ | ------------------ |
| setting_key (PK) | VARCHAR(100) | รหัสการตั้งค่า         |
| setting_value    | JSONB        | ค่าการตั้งค่า          |
| description      | VARCHAR(255) | คำอธิบาย (Nullable) |
| updated_by (FK)  | UUID         | ผู้แก้ไข              |
| updated_at       | Timestamp    | วันที่แก้ไข            |



**24. review_round_files — ไฟล์ในรอบตรวจ**

| คอลัมน์                     | ชนิดข้อมูล   | รายละเอียด       |
| ------------------------- | --------- | --------------- |
| review_round_file_id (PK) | UUID      | รหัสรายการ       |
| review_round_id (FK)      | UUID      | รหัสรอบตรวจ      |
| version_id (FK)           | UUID      | รหัส Version ไฟล์ |
| sort_order                | Int       | ลำดับไฟล์         |
| created_at                | Timestamp | วันที่เชื่อมโยง      |



**25. notification_deliveries — ประวัติการส่ง Email**

| คอลัมน์                | ชนิดข้อมูล      | รายละเอียด               |
| -------------------- | ------------ | ----------------------- |
| delivery_id (PK)     | UUID         | รหัสการส่ง                |
| notification_id (FK) | UUID         | การแจ้งเตือนที่เกี่ยวข้อง      |
| channel              | ENUM         | EMAIL                   |
| recipient_email      | VARCHAR(255) | อีเมลผู้รับ                 |
| status               | ENUM         | PENDING / SENT / FAILED |
| sent_at              | Timestamp    | เวลาส่งสำเร็จ (Nullable)  |
| attempt_count        | Int          | จำนวนครั้งที่พยายามส่ง       |
| error_message        | TEXT         | ข้อความผิดพลาด (Nullable) |
| created_at           | Timestamp    | วันที่สร้าง                 |
