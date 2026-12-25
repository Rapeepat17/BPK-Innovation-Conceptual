import type { Prisma, PrismaClient } from "../../../generated/prisma/index.js";
import { buildTargetPathForEvent } from "../links/linkBuilder.js";
import type {
  NotificationDomainEvent,
  PreparedNotificationRecord,
} from "../types/notification.types.js";
import { NotificationEventKeys } from "./eventKeys.js";
import {
  resolveActiveAdmins,
  resolveProjectOwnerAndMembers,
  resolveUsersByIds,
} from "./recipientResolver.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

/**
 * แปลง Domain Event ของทั้ง 8 เหตุการณ์หลัก (+ เหตุการณ์ต่อเนื่องใน Workflow)
 * ให้เป็นรายการ PreparedNotificationRecord พร้อม Subject, Message, TargetPath และ Snapshot สำหรับ Template
 */
export async function buildNotificationsForDomainEvent(
  db: DbClient,
  event: NotificationDomainEvent
): Promise<PreparedNotificationRecord[]> {
  const occurredAtIso = (event.occurredAt ?? new Date()).toISOString();

  switch (event.eventType) {
    // =========================================================================
    // 1. มีการส่งโครงการใหม่ -> แจ้ง ADMIN + ยืนยันให้ USER ผู้ส่ง
    // =========================================================================
    case "PROJECT_SUBMITTED": {
      const [admins, submitters] = await Promise.all([
        resolveActiveAdmins(db),
        event.submitterUserId
          ? resolveUsersByIds(db, [event.submitterUserId])
          : Promise.resolve([]),
      ]);
      const actionLabel = event.isContinuation
        ? "ส่งโครงการใหม่ (ดำเนินการต่อเนื่อง)"
        : "ส่งแผนงาน / บทคัดย่อโครงการใหม่";

      const adminRecords: PreparedNotificationRecord[] = admins.map(
        (admin) => {
          const targetPath = buildTargetPathForEvent({
            eventType: "PROJECT_SUBMITTED",
            recipientRole: "ADMIN",
            projectId: event.projectId,
          });

          const subject = `[BPK Innovation] มีโครงการใหม่รอตรวจสอบ: ${event.projectCode}`;
          const message = `${event.submitterName}${
            event.departmentName ? ` (${event.departmentName})` : ""
          } ได้ส่งแผนงาน/บทคัดย่อโครงการ "${event.projectName}" (${event.projectCode}) เพื่อรอผู้ดูแลระบบตรวจสอบเอกสารและมอบหมายคณะทำงาน`;

          return {
            userId: admin.userId,
            recipientName: admin.fullName,
            recipientEmail: admin.email,
            recipientRole: "ADMIN",
            isBlockedDomain: admin.isBlockedDomain,
            cycleId: event.cycleId,
            eventKey: NotificationEventKeys.projectSubmitted(
              event.cycleId,
              admin.userId
            ),
            eventType: "PROJECT_SUBMITTED",
            templateVariant: "NEW_ASSIGNMENT",
            subject,
            message,
            targetPath,
            templateData: {
              templateVariant: "NEW_ASSIGNMENT",
              badgeLabel: "โครงการใหม่รอตรวจสอบ",
              recipientName: admin.fullName,
              headline:
                "มีโครงการใหม่ส่งเข้าสู่ระบบเพื่อรอตรวจสอบและมอบหมายคณะทำงาน",
              projectName: event.projectName,
              projectCode: event.projectCode,
              projectTypeName: event.projectTypeName,
              departmentName: event.departmentName,
              eventLabel: actionLabel,
              stageLabel: "ขั้น PLAN · รอตรวจสอบเอกสาร",
              actorName: event.submitterName,
              detailTitle: "สิ่งที่ต้องดำเนินการ",
              detailMessage:
                "กรุณาตรวจสอบความครบถ้วนของบทคัดย่อและเอกสารแผนงาน พร้อมมอบหมายคณะทำงาน (Working Team) อย่างน้อย 3 ท่านเพื่อพิจารณาโครงการ",
              occurredAtIso,
              targetPath,
              ctaLabel: "ตรวจสอบเอกสารและมอบหมายทีม",
            },
          };
        }
      );

      const submitterRecords: PreparedNotificationRecord[] = submitters.map(
        (submitter) => {
          const targetPath = buildTargetPathForEvent({
            eventType: "PROJECT_SUBMITTED",
            recipientRole: "USER",
            projectId: event.projectId,
          });

          const subject = `[BPK Innovation] ระบบได้รับโครงการของคุณแล้ว: ${event.projectCode}`;
          const message = `ระบบได้รับแผนงาน/บทคัดย่อโครงการ "${event.projectName}" (${event.projectCode}) เรียบร้อยแล้ว อยู่ระหว่างรอผู้ดูแลระบบตรวจสอบเอกสารและมอบหมายคณะทำงานพิจารณา`;

          return {
            userId: submitter.userId,
            recipientName: submitter.fullName,
            recipientEmail: submitter.email,
            recipientRole: "USER",
            isBlockedDomain: submitter.isBlockedDomain,
            cycleId: event.cycleId,
            eventKey: NotificationEventKeys.projectSubmittedConfirm(
              event.cycleId,
              submitter.userId
            ),
            eventType: "PROJECT_SUBMITTED",
            templateVariant: "STATUS_UPDATE",
            subject,
            message,
            targetPath,
            templateData: {
              templateVariant: "STATUS_UPDATE",
              badgeLabel: "ยืนยันการส่งโครงการ",
              recipientName: submitter.fullName,
              headline: "ระบบได้รับแผนงาน / บทคัดย่อโครงการของคุณเรียบร้อยแล้ว",
              projectName: event.projectName,
              projectCode: event.projectCode,
              projectTypeName: event.projectTypeName,
              departmentName: event.departmentName,
              eventLabel: actionLabel,
              stageLabel: "ขั้น PLAN · รอผู้ดูแลระบบตรวจสอบและมอบหมายทีม",
              actorName: event.submitterName,
              detailTitle: "ขั้นตอนถัดไป",
              detailMessage:
                "ผู้ดูแลระบบจะตรวจสอบเอกสารและมอบหมายคณะทำงาน (Working Team) เพื่อพิจารณาแผนงานของคุณ โดยระบบจะแจ้งเตือนความคืบหน้าให้ทราบผ่านอีเมลอีกครั้ง",
              occurredAtIso,
              targetPath,
              ctaLabel: "ติดตามสถานะโครงการ",
            },
          };
        }
      );

      return [...adminRecords, ...submitterRecords];
    }

    // =========================================================================
    // 2. ADMIN มอบหมายคณะทำงาน -> แจ้ง WORKING_TEAM
    // =========================================================================
    case "ASSIGNED_WORKING_TEAM": {
      const reviewers = await resolveUsersByIds(
        db,
        event.workingTeamUserIds,
        "WORKING_TEAM"
      );

      return reviewers.map((reviewer) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "ASSIGNED_WORKING_TEAM",
          recipientRole: "WORKING_TEAM",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] มอบหมายพิจารณาโครงการ: ${event.projectCode}`;
        const message = `${event.adminName} ได้มอบหมายให้คุณเป็นคณะทำงานพิจารณาแผนงานโครงการ "${event.projectName}" (${event.projectCode})`;

        return {
          userId: reviewer.userId,
          recipientName: reviewer.fullName,
          recipientEmail: reviewer.email,
          recipientRole: "WORKING_TEAM",
          isBlockedDomain: reviewer.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.assignedWorkingTeam(
            event.reviewRoundId,
            reviewer.userId
          ),
          eventType: "ASSIGNED_WORKING_TEAM",
          templateVariant: "NEW_ASSIGNMENT",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "NEW_ASSIGNMENT",
            badgeLabel: "งานที่ได้รับมอบหมาย",
            recipientName: reviewer.fullName,
            headline: "คุณได้รับมอบหมายให้เป็นคณะทำงานพิจารณาแผนงานโครงการ (PLAN)",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "มอบหมายคณะทำงานพิจารณาโครงการ",
            stageLabel: "ขั้น PLAN · รอคณะทำงานพิจารณา",
            actorName: event.adminName,
            detailTitle: event.note
              ? "ข้อความเพิ่มเติมจากผู้ดูแลระบบ"
              : "รายละเอียดการพิจารณา",
            detailMessage:
              event.note ||
              "กรุณาเข้าตรวจสอบเอกสารแผนงาน/บทคัดย่อ และบันทึกผลการพิจารณาพร้อมข้อเสนอแนะเชิงพัฒนาในระบบ",
            occurredAtIso,
            targetPath,
            ctaLabel: "เข้าสู่หน้าพิจารณาโครงการ",
          },
        };
      });
    }

    // =========================================================================
    // 3. ผลการตรวจสอบโครงการ (ผ่านขั้น PLAN -> เข้าสู่ขั้น DO) -> แจ้ง USER
    // =========================================================================
    case "PLAN_APPROVED": {
      const owners = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: false,
      });

      return owners.map((owner) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "PLAN_APPROVED",
          recipientRole: "USER",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] แผนงานผ่านการพิจารณา (เข้าสู่ขั้น DO): ${event.projectCode}`;
        const message = `แผนงานโครงการ "${event.projectName}" (${event.projectCode}) ผ่านการพิจารณาจากคณะทำงานครบทุกท่านแล้ว สามารถดำเนินโครงการในขั้นตอน DO ได้ทันที`;

        return {
          userId: owner.userId,
          recipientName: owner.fullName,
          recipientEmail: owner.email,
          recipientRole: "USER",
          isBlockedDomain: owner.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.planApproved(
            event.reviewRoundId,
            owner.userId
          ),
          eventType: "PLAN_APPROVED",
          templateVariant: "STATUS_UPDATE",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "STATUS_UPDATE",
            badgeLabel: "อัปเดตสถานะโครงการ",
            recipientName: owner.fullName,
            headline: "แผนงานโครงการของคุณผ่านการพิจารณาแล้ว พร้อมเข้าสู่ขั้นตอน DO",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "ผ่านการพิจารณาแผนงาน (PLAN)",
            stageLabel: "ขั้น DO · กำลังดำเนินงานและรอส่งผลงานฉบับเต็ม",
            actorName: event.actorName || "คณะทำงานพิจารณาโครงการ (Working Team)",
            detailTitle: "ข้อเสนอแนะ / ขั้นตอนถัดไป",
            detailMessage:
              event.commentSummary ||
              "ท่านสามารถดูความเห็นเพิ่มเติมของคณะทำงานในระบบ และเมื่อดำเนินโครงการเสร็จสิ้น สามารถอัปโหลดไฟล์ผลงานฉบับเต็มในขั้นตอน DO เพื่อเข้าสู่การประเมินผล",
            occurredAtIso,
            targetPath,
            ctaLabel: "เปิดดูรายละเอียดโครงการ",
          },
        };
      });
    }

    // =========================================================================
    // 4. มีการขอให้แก้ไขเอกสาร (Admin หรือ Working Team ในขั้น PLAN / STUDY) -> แจ้ง USER
    // =========================================================================
    case "REVISION_REQUIRED": {
      const owners = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: false,
      });

      const sourceMeta =
        event.revisionSource === "ADMIN_RETURN"
          ? {
              eventLabel: "ผู้ดูแลระบบส่งกลับให้แก้ไขเอกสาร",
              stageLabel: `ขั้น ${event.currentStage || "PLAN"} · รอแก้ไขเอกสาร`,
              subjectPrefix: "แจ้งแก้ไขเอกสารโครงการ",
              actorFallback: "ผู้ดูแลระบบ (Admin)",
            }
          : event.revisionSource === "PLAN_REVIEW"
            ? {
                eventLabel: "คณะทำงานขอให้ปรับปรุงแผนงาน (PLAN)",
                stageLabel: "ขั้น PLAN · รอส่งแผนงานฉบับแก้ไข",
                subjectPrefix: "แจ้งปรับปรุงแผนงานโครงการ",
                actorFallback: "คณะทำงาน (Working Team)",
              }
            : {
                eventLabel: "คณะทำงานขอให้ปรับปรุงผลงานฉบับเต็ม (ส่งกลับขั้น DO)",
                stageLabel: "ขั้น DO · รอส่งผลงานฉบับแก้ไข",
                subjectPrefix: "แจ้งปรับปรุงผลงานฉบับเต็ม",
                actorFallback: "คณะทำงาน (Working Team)",
              };

      return owners.map((owner) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "REVISION_REQUIRED",
          recipientRole: "USER",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] ${sourceMeta.subjectPrefix}: ${event.projectCode}`;
        const message = `${sourceMeta.eventLabel} สำหรับโครงการ "${event.projectName}" (${event.projectCode}): ${event.reason}`;

        return {
          userId: owner.userId,
          recipientName: owner.fullName,
          recipientEmail: owner.email,
          recipientRole: "USER",
          isBlockedDomain: owner.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.revisionRequired(
            event.revisionSource,
            event.dedupRefId,
            owner.userId
          ),
          eventType: "REVISION_REQUIRED",
          templateVariant: "ACTION_REQUIRED",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "ACTION_REQUIRED",
            badgeLabel: "รอดำเนินการแก้ไข",
            recipientName: owner.fullName,
            headline: "โครงการของคุณมีข้อเสนอแนะเพื่อปรับปรุงและส่งเอกสารแก้ไข",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: sourceMeta.eventLabel,
            stageLabel: sourceMeta.stageLabel,
            actorName: event.actorName || sourceMeta.actorFallback,
            detailTitle: "รายละเอียดสิ่งที่ต้องแก้ไข / ข้อเสนอแนะ",
            detailMessage: event.reason,
            occurredAtIso,
            targetPath,
            ctaLabel: "ดูข้อเสนอแนะและอัปโหลดไฟล์แก้ไข",
          },
        };
      });
    }

    // =========================================================================
    // 5. ผลการประเมินโครงการ (STUDY) -> แจ้ง USER (+ แจ้ง ADMIN รอปิดโครงการ)
    // =========================================================================
    case "STUDY_APPROVED": {
      const records: PreparedNotificationRecord[] = [];
      const owners = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: false,
      });

      const highlights: Array<{ label: string; value: string }> = [];
      if (event.averageScore != null) {
        const scoreText =
          event.maxScore != null
            ? `${event.averageScore.toFixed(2)} / ${event.maxScore.toFixed(2)} คะแนน`
            : `${event.averageScore.toFixed(2)} คะแนน`;
        highlights.push({ label: "คะแนนประเมินเฉลี่ย", value: scoreText });
      }
      if (event.programLevelLabel) {
        highlights.push({
          label: "ระดับผลงานที่ประเมิน",
          value: event.programLevelLabel,
        });
      }

      for (const owner of owners) {
        const targetPath = buildTargetPathForEvent({
          eventType: "STUDY_APPROVED",
          recipientRole: "USER",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] แจ้งผลการประเมินผลงาน (STUDY): ${event.projectCode}`;
        const message = `ผลงานโครงการ "${event.projectName}" (${event.projectCode}) ผ่านการประเมินขั้น STUDY จากคณะทำงานครบทุกท่านแล้ว อยู่ระหว่างรอผู้ดูแลระบบตรวจสอบและปิดรอบโครงการ`;

        records.push({
          userId: owner.userId,
          recipientName: owner.fullName,
          recipientEmail: owner.email,
          recipientRole: "USER",
          isBlockedDomain: owner.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.studyApprovedUser(
            event.reviewRoundId,
            owner.userId
          ),
          eventType: "STUDY_APPROVED",
          templateVariant: "RESULT_ANNOUNCEMENT",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "RESULT_ANNOUNCEMENT",
            badgeLabel: "ผลการประเมินโครงการ",
            recipientName: owner.fullName,
            headline: "ผลงานโครงการของคุณผ่านการประเมินขั้น STUDY เรียบร้อยแล้ว",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "ผ่านการประเมินผลงานฉบับเต็ม (STUDY)",
            stageLabel: "รอผู้ดูแลระบบตรวจสอบและปิดรอบโครงการ",
            actorName: event.actorName || "คณะทำงานประเมินโครงการ (Working Team)",
            detailTitle: "สรุปผลการประเมิน",
            detailMessage:
              event.commentSummary ||
              "คณะทำงานได้ประเมินผลงานครบทุกท่านแล้ว ขณะนี้อยู่ระหว่างรอผู้ดูแลระบบตรวจสอบความครบถ้วนเพื่อปิดรอบโครงการ (CLOSED)",
            highlights,
            occurredAtIso,
            targetPath,
            ctaLabel: "ดูรายละเอียดผลการประเมิน",
          },
        });
      }

      if (event.notifyAdminsToClose !== false) {
        const admins = await resolveActiveAdmins(db);
        for (const admin of admins) {
          const adminPath = buildTargetPathForEvent({
            eventType: "STUDY_AWAITING_ADMIN_CLOSE",
            recipientRole: "ADMIN",
            projectId: event.projectId,
          });

          records.push({
            userId: admin.userId,
            recipientName: admin.fullName,
            recipientEmail: admin.email,
            recipientRole: "ADMIN",
            isBlockedDomain: admin.isBlockedDomain,
            cycleId: event.cycleId,
            eventKey: NotificationEventKeys.studyAwaitingAdminClose(
              event.reviewRoundId,
              admin.userId
            ),
            eventType: "STUDY_AWAITING_ADMIN_CLOSE",
            templateVariant: "ACTION_REQUIRED",
            subject: `[BPK Innovation] โครงการประเมินครบแล้ว รอปิดโครงการ: ${event.projectCode}`,
            message: `คณะทำงานประเมินผลงานโครงการ "${event.projectName}" (${event.projectCode}) ครบทุกท่านแล้ว กรุณาตรวจสอบความครบถ้วนและปิดโครงการ`,
            targetPath: adminPath,
            templateData: {
              templateVariant: "ACTION_REQUIRED",
              badgeLabel: "รอปิดรอบโครงการ",
              recipientName: admin.fullName,
              headline: "คณะทำงานประเมินขั้น STUDY ครบถ้วนแล้ว รอผู้ดูแลระบบปิดโครงการ",
              projectName: event.projectName,
              projectCode: event.projectCode,
              projectTypeName: event.projectTypeName,
              departmentName: event.departmentName,
              eventLabel: "ประเมิน STUDY เสร็จสมบูรณ์ รอปิดรอบโครงการ",
              stageLabel: "ขั้น CLOSED · รอยืนยันปิดโครงการ",
              actorName: event.actorName || "คณะทำงาน (Working Team)",
              detailTitle: "สิ่งที่ต้องดำเนินการ",
              detailMessage:
                "กรุณาตรวจสอบประเภทผลงาน เวทีประกวดที่แนะนำ และกดยืนยันปิดรอบการดำเนินงานโครงการในระบบ",
              highlights,
              occurredAtIso,
              targetPath: adminPath,
              ctaLabel: "ตรวจสอบและปิดโครงการ",
            },
          });
        }
      }

      return records;
    }

    // =========================================================================
    // 6. ADMIN ปิดรอบการดำเนินงาน (CLOSED) -> แจ้ง USER
    // =========================================================================
    case "PROJECT_CLOSED": {
      const owners = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: false,
      });

      const contests = (event.recommendedContests ?? []).filter(Boolean);
      const highlights: Array<{ label: string; value: string }> = [
        { label: "สถานะรอบโครงการ", value: "ปิดรอบโครงการสมบูรณ์ (CLOSED)" },
      ];
      if (contests.length > 0) {
        highlights.push({
          label: "เวทีประกวดที่แนะนำ",
          value: contests.join(", "),
        });
      }

      return owners.map((owner) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "PROJECT_CLOSED",
          recipientRole: "USER",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] ปิดรอบการดำเนินงานโครงการเรียบร้อย: ${event.projectCode}`;
        const message = `โครงการ "${event.projectName}" (${event.projectCode}) ได้รับการตรวจสอบความครบถ้วนและปิดรอบการดำเนินงาน (CLOSED) เรียบร้อยแล้ว`;

        return {
          userId: owner.userId,
          recipientName: owner.fullName,
          recipientEmail: owner.email,
          recipientRole: "USER",
          isBlockedDomain: owner.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.projectClosed(
            event.cycleId,
            owner.userId
          ),
          eventType: "PROJECT_CLOSED",
          templateVariant: "STATUS_UPDATE",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "STATUS_UPDATE",
            badgeLabel: "ปิดรอบโครงการ (CLOSED)",
            recipientName: owner.fullName,
            headline: "โครงการของคุณได้รับการอนุมัติปิดรอบการดำเนินงานเรียบร้อยแล้ว",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "ผู้ดูแลระบบปิดรอบโครงการ (CLOSED)",
            stageLabel: "ขั้น CLOSED · เสร็จสมบูรณ์",
            actorName: event.adminName,
            detailTitle: "หมายเหตุการปิดโครงการ",
            detailMessage:
              event.closingNote ||
              "ผู้ดูแลระบบได้ตรวจสอบความครบถ้วนของเอกสารและผลการประเมิน พร้อมบันทึกปิดรอบการดำเนินงานโครงการเรียบร้อยแล้ว",
            highlights,
            occurredAtIso,
            targetPath,
            ctaLabel: "เปิดดูประวัติและสรุปผลโครงการ",
          },
        };
      });
    }

    // =========================================================================
    // 7. การดำเนินการส่งผลงานเข้าประกวด -> แจ้งผู้เกี่ยวข้อง (USER / ADMIN)
    // =========================================================================
    case "CONTEST_SUBMITTED": {
      const scopeLabel =
        event.contestScope === "EXTERNAL"
          ? "เวทีประกวดภายนอกโรงพยาบาล"
          : "เวทีประกวดภายในโรงพยาบาล";

      // หาก USER เป็นผู้กดส่งประกวด -> แจ้ง ADMIN + ยืนยันให้ USER
      // หาก ADMIN เป็นผู้บันทึกส่งประกวด -> แจ้ง USER เจ้าของโครงการ
      const owners = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: false,
      });
      const admins =
        event.submittedByRole === "USER" ? await resolveActiveAdmins(db) : [];
      const allRecipients = [...owners, ...admins];

      return allRecipients.map((recipient) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "CONTEST_SUBMITTED",
          recipientRole: recipient.role,
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] แจ้งการส่งผลงานเข้าประกวด (${event.contestName}): ${event.projectCode}`;
        const message = `โครงการ "${event.projectName}" (${event.projectCode}) ได้ดำเนินการส่งผลงานเข้าประกวดในรายการ "${event.contestName}" (${scopeLabel})`;

        return {
          userId: recipient.userId,
          recipientName: recipient.fullName,
          recipientEmail: recipient.email,
          recipientRole: recipient.role,
          isBlockedDomain: recipient.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.contestSubmitted(
            event.cycleId,
            event.submissionRefId,
            recipient.userId
          ),
          eventType: "CONTEST_SUBMITTED",
          templateVariant: "STATUS_UPDATE",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "STATUS_UPDATE",
            badgeLabel: "การส่งผลงานเข้าประกวด",
            recipientName: recipient.fullName,
            headline: `ดำเนินการส่งผลงานเข้าประกวดรายการ "${event.contestName}"`,
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "ส่งผลงานเข้าประกวด",
            stageLabel: scopeLabel,
            actorName: event.actorName || "ระบบจัดการประกวด",
            detailTitle: "รายละเอียดการส่งประกวด",
            detailMessage:
              event.note ||
              `บันทึกข้อมูลการส่งผลงานเข้าประกวดรายการ "${event.contestName}" เรียบร้อยแล้ว`,
            highlights: [
              { label: "เวทีประกวด", value: event.contestName },
              { label: "ประเภทเวที", value: scopeLabel },
            ],
            occurredAtIso,
            targetPath,
            ctaLabel: "เปิดดูรายละเอียดโครงการ",
          },
        };
      });
    }

    // =========================================================================
    // 8. การประกาศผลการประกวด -> แจ้ง USER (เจ้าของโครงการ + สมาชิกในทีม)
    // =========================================================================
    case "CONTEST_RESULT_ANNOUNCED": {
      const recipients = await resolveProjectOwnerAndMembers(db, {
        projectId: event.projectId,
        ownerUserId: event.ownerUserId,
        includeMembers: event.includeProjectMembers ?? true,
      });

      const highlights: Array<{ label: string; value: string }> = [
        { label: "เวทีการประกวด", value: event.contestName },
        { label: "ผลการประกวด / รางวัล", value: event.awardTitle },
      ];
      if (event.awardLevel) {
        highlights.push({ label: "ระดับเวที", value: event.awardLevel });
      }
      if (event.year) {
        highlights.push({ label: "ปีที่ได้รับ", value: String(event.year) });
      }

      return recipients.map((recipient) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "CONTEST_RESULT_ANNOUNCED",
          recipientRole: recipient.role,
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] ประกาศผลการประกวด (${event.awardTitle}): ${event.projectCode}`;
        const message = `ขอแสดงความยินดี! โครงการ "${event.projectName}" (${event.projectCode}) ได้รับประกาศผลการประกวด "${event.awardTitle}" จากเวที ${event.contestName}`;

        return {
          userId: recipient.userId,
          recipientName: recipient.fullName,
          recipientEmail: recipient.email,
          recipientRole: recipient.role,
          isBlockedDomain: recipient.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.contestResultAnnounced(
            event.resultRefId,
            recipient.userId
          ),
          eventType: "CONTEST_RESULT_ANNOUNCED",
          templateVariant: "RESULT_ANNOUNCEMENT",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "RESULT_ANNOUNCEMENT",
            badgeLabel: "ประกาศผลการประกวด",
            recipientName: recipient.fullName,
            headline: `ประกาศผลการประกวดผลงาน: ${event.awardTitle}`,
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: "ประกาศผลรางวัล / ผลการประกวด",
            stageLabel: event.contestName,
            actorName: event.actorName || "ผู้ดูแลระบบ (Admin)",
            detailTitle: "รายละเอียดผลการประกวด",
            detailMessage:
              event.summary ||
              `ผลงานโครงการ "${event.projectName}" ได้รับการบันทึกผลการประกวด "${event.awardTitle}" จากรายการ ${event.contestName}`,
            highlights,
            occurredAtIso,
            targetPath,
            ctaLabel: "เปิดดูรายละเอียดผลงาน",
          },
        };
      });
    }

    // =========================================================================
    // ต่อเนื่อง A: USER ส่งเอกสารแผนงานฉบับแก้ไข -> แจ้ง WORKING_TEAM (หรือ ADMIN)
    // =========================================================================
    case "PLAN_RESUBMITTED": {
      const hasWorkingTeam = event.workingTeamUserIds.length > 0;
      const recipients = hasWorkingTeam
        ? await resolveUsersByIds(db, event.workingTeamUserIds, "WORKING_TEAM")
        : await resolveActiveAdmins(db);

      return recipients.map((recipient) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "PLAN_RESUBMITTED",
          recipientRole: recipient.role,
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] ส่งแผนงานฉบับแก้ไข (${event.versionLabel}): ${event.projectCode}`;
        const message = `${event.submitterName} ได้อัปโหลดแผนงานฉบับแก้ไข (${event.versionLabel}) สำหรับโครงการ "${event.projectName}" (${event.projectCode}) เรียบร้อยแล้ว`;

        return {
          userId: recipient.userId,
          recipientName: recipient.fullName,
          recipientEmail: recipient.email,
          recipientRole: recipient.role,
          isBlockedDomain: recipient.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.planResubmitted(
            event.dedupRefId,
            recipient.userId
          ),
          eventType: "PLAN_RESUBMITTED",
          templateVariant: "NEW_ASSIGNMENT",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "NEW_ASSIGNMENT",
            badgeLabel: "ส่งแผนงานฉบับแก้ไข",
            recipientName: recipient.fullName,
            headline: `ผู้ดำเนินโครงการส่งไฟล์แผนงานฉบับแก้ไข (${event.versionLabel}) เพื่อรอพิจารณาอีกครั้ง`,
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: `ส่งแก้ไขแผนงาน (${event.versionLabel})`,
            stageLabel: "ขั้น PLAN · รอตรวจสอบแผนงานฉบับแก้ไข",
            actorName: event.submitterName,
            detailTitle: "หมายเหตุจากผู้ดำเนินโครงการ",
            detailMessage:
              event.note ||
              "ผู้ดำเนินโครงการได้ปรับปรุงเอกสารตามข้อเสนอแนะเรียบร้อยแล้ว กรุณาเข้าตรวจสอบเอกสารเวอร์ชันล่าสุดในระบบ",
            occurredAtIso,
            targetPath,
            ctaLabel:
              recipient.role === "ADMIN"
                ? "ตรวจสอบเอกสารและมอบหมายทีม"
                : "เข้าพิจารณาแผนงานฉบับแก้ไข",
          },
        };
      });
    }

    // =========================================================================
    // ต่อเนื่อง B: USER ส่งผลงานฉบับเต็มขั้น DO เข้าประเมิน STUDY -> แจ้ง WORKING_TEAM
    // =========================================================================
    case "DO_SUBMITTED": {
      const reviewers = await resolveUsersByIds(
        db,
        event.workingTeamUserIds,
        "WORKING_TEAM"
      );

      return reviewers.map((reviewer) => {
        const targetPath = buildTargetPathForEvent({
          eventType: "DO_SUBMITTED",
          recipientRole: "WORKING_TEAM",
          projectId: event.projectId,
        });

        const subject = `[BPK Innovation] มีผลงานฉบับเต็มรอประเมิน (STUDY): ${event.projectCode}`;
        const message = `${event.submitterName} ส่งผลงานฉบับเต็ม (${event.versionLabel}, ${event.fileCount} ไฟล์) ของโครงการ "${event.projectName}" (${event.projectCode}) เข้าสู่ขั้นตอน STUDY แล้ว`;

        return {
          userId: reviewer.userId,
          recipientName: reviewer.fullName,
          recipientEmail: reviewer.email,
          recipientRole: "WORKING_TEAM",
          isBlockedDomain: reviewer.isBlockedDomain,
          cycleId: event.cycleId,
          eventKey: NotificationEventKeys.doSubmitted(
            event.reviewRoundId,
            reviewer.userId
          ),
          eventType: "DO_SUBMITTED",
          templateVariant: "NEW_ASSIGNMENT",
          subject,
          message,
          targetPath,
          templateData: {
            templateVariant: "NEW_ASSIGNMENT",
            badgeLabel: "รอประเมินผลงาน (STUDY)",
            recipientName: reviewer.fullName,
            headline: "ผู้ดำเนินโครงการส่งผลงานฉบับเต็มเข้าสู่ขั้นตอนการประเมินผล (STUDY)",
            projectName: event.projectName,
            projectCode: event.projectCode,
            projectTypeName: event.projectTypeName,
            departmentName: event.departmentName,
            eventLabel: `ส่งผลงานฉบับเต็ม (${event.versionLabel}) จำนวน ${event.fileCount} ไฟล์`,
            stageLabel: "ขั้น STUDY · รอคณะทำงานให้คะแนนประเมิน",
            actorName: event.submitterName,
            detailTitle: "หมายเหตุการส่งผลงาน",
            detailMessage:
              event.note ||
              "กรุณาเข้าตรวจสอบไฟล์ผลงานฉบับเต็มและบันทึกคะแนนประเมินรายเกณฑ์ในขั้นตอน STUDY",
            occurredAtIso,
            targetPath,
            ctaLabel: "เข้าประเมินผลงาน (STUDY)",
          },
        };
      });
    }
  }
}
