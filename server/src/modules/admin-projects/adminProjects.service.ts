import prisma from "../../config/prisma.js";
import { HttpError } from "../../utils/httpError.js";
import { recordAuditLog } from "../../utils/auditLog.js";
import { loadProjectDetail } from "../projects/projectDetail.service.js";
import {
  dispatchDeliveriesInBackground,
  persistNotificationsInTx,
} from "../notifications/index.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getAdminProjectDetail(projectId: string) {
  return loadProjectDetail(projectId, { scopeWhere: { isActive: true } });
}

export async function listWorkingTeamCandidates() {
  return prisma.user.findMany({
    where: { isActive: true, role: "WORKING_TEAM" },
    orderBy: { fullName: "asc" },
    select: {
      userId: true,
      employeeId: true,
      fullName: true,
      email: true,
      phone: true,
      position: true,
      specialty: true,
      department: {
        select: { departmentName: true },
      },
    },
  });
}

export async function assignWorkingTeamAndForward(
  projectId: string,
  workingTeamIds: string[],
  adminUserId: string,
  note?: string
) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const uniqueIds = Array.from(
    new Set(workingTeamIds.filter((id) => UUID_REGEX.test(id)))
  );
  if (uniqueIds.length < 3) {
    throw new HttpError(400, "กรุณาเลือก Working Team อย่างน้อย 3 คน");
  }

  await prisma.$transaction(async (tx) => {
    const [project, workingUsers, adminUser] = await Promise.all([
      tx.project.findFirst({
        where: { projectId, isActive: true },
        select: {
          projectId: true,
          projectCode: true,
          projectName: true,
          cycles: {
            orderBy: { cycleNumber: "desc" },
            take: 1,
            select: {
              cycleId: true,
              currentStage: true,
              cycleStatus: true,
              files: {
                where: { isActive: true, fileStage: "PLAN" },
                select: {
                  versions: {
                    where: { isLatest: true },
                    select: { versionId: true, versionLabel: true },
                  },
                },
              },
              reviewRounds: {
                where: { reviewStage: "PLAN" },
                orderBy: { roundNumber: "desc" },
                take: 1,
                select: { roundNumber: true, status: true },
              },
            },
          },
        },
      }),
      tx.user.findMany({
        where: {
          userId: { in: uniqueIds },
          role: "WORKING_TEAM",
          isActive: true,
        },
        select: { userId: true, fullName: true },
      }),
      tx.user.findUnique({
        where: { userId: adminUserId },
        select: { fullName: true },
      }),
    ]);

    if (!project) {
      throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
    }

    const cycle = project.cycles[0];
    if (!cycle) {
      throw new HttpError(400, "ไม่พบรอบการดำเนินงานของโครงการ");
    }

    await tx.$executeRaw`
      SELECT 1 FROM project_cycles WHERE cycle_id = ${cycle.cycleId}::uuid FOR UPDATE
    `;

    const lockedCycle = await tx.projectCycle.findUnique({
      where: { cycleId: cycle.cycleId },
      select: {
        currentStage: true,
        cycleStatus: true,
        reviewRounds: {
          where: {
            reviewStage: "PLAN",
            status: { in: ["PENDING", "IN_PROGRESS"] },
          },
          select: { reviewRoundId: true },
        },
      },
    });

    if (
      !lockedCycle ||
      lockedCycle.currentStage !== "PLAN" ||
      lockedCycle.cycleStatus !== "PENDING_REVIEW"
    ) {
      throw new HttpError(
        400,
        "โครงการนี้ไม่ได้อยู่ในสถานะรอ Admin ตรวจสอบเอกสารขั้น PLAN"
      );
    }
    if (lockedCycle.reviewRounds.length > 0) {
      throw new HttpError(
        409,
        "โครงการนี้ถูกมอบหมาย Working Team ในรอบปัจจุบันไปแล้ว"
      );
    }
    if (workingUsers.length !== uniqueIds.length) {
      throw new HttpError(
        400,
        "พบรายชื่อ Working Team ที่ไม่ถูกต้องหรือถูกปิดใช้งาน"
      );
    }

    await tx.cycleWorkingTeam.updateMany({
      where: {
        cycleId: cycle.cycleId,
        userId: { notIn: uniqueIds },
        isActive: true,
      },
      data: { isActive: false },
    });

    for (const userId of uniqueIds) {
      await tx.cycleWorkingTeam.upsert({
        where: {
          cycleId_userId: {
            cycleId: cycle.cycleId,
            userId,
          },
        },
        update: {
          isActive: true,
          assignedBy: adminUserId,
          assignedAt: new Date(),
        },
        create: {
          cycleId: cycle.cycleId,
          userId,
          assignedBy: adminUserId,
          isActive: true,
        },
      });
    }

    const nextRoundNumber = (cycle.reviewRounds[0]?.roundNumber ?? 0) + 1;
    const latestVersions = cycle.files.flatMap((f) => f.versions);
    const versionLabel = latestVersions[0]?.versionLabel ?? "PLAN_v1.0";

    const reviewRound = await tx.reviewRound.create({
      data: {
        cycleId: cycle.cycleId,
        versionLabel,
        reviewStage: "PLAN",
        roundNumber: nextRoundNumber,
        reviewerCount: uniqueIds.length,
        requiredCount: uniqueIds.length,
        status: "PENDING",
        startedAt: new Date(),
      },
    });

    if (latestVersions.length > 0) {
      await tx.reviewRoundFile.createMany({
        data: latestVersions.map((v, idx) => ({
          reviewRoundId: reviewRound.reviewRoundId,
          versionId: v.versionId,
          sortOrder: idx + 1,
        })),
        skipDuplicates: true,
      });
    }

    await tx.review.createMany({
      data: uniqueIds.map((reviewerId) => ({
        reviewRoundId: reviewRound.reviewRoundId,
        reviewerId,
        reviewerRole: "WORKING_TEAM",
        reviewStatus: "PENDING",
      })),
      skipDuplicates: true,
    });

    const trimmedNote = note?.trim();
    const namesLabel = workingUsers.map((u) => u.fullName).join(", ");
    const changeReason = trimmedNote
      ? `มอบหมาย Working Team (${namesLabel}) · ${trimmedNote}`
      : `มอบหมาย Working Team (${namesLabel})`;

    await tx.statusHistory.create({
      data: {
        cycleId: cycle.cycleId,
        changedBy: adminUserId,
        actorRole: "ADMIN",
        oldStage: cycle.currentStage,
        newStage: cycle.currentStage,
        oldStatus: cycle.cycleStatus,
        newStatus: cycle.cycleStatus,
        actionLabel: "ตรวจสอบเอกสารและมอบหมาย Working Team",
        changeReason,
      },
    });

    await recordAuditLog(
      {
        userId: adminUserId,
        action: "STAGE_CHANGE",
        category: "CONFIRM",
        subType: "ASSIGN_WORKING_TEAM",
        entityType: "PROJECT",
        entityId: project.projectId,
        actorName: adminUser?.fullName || "Admin",
        actorRole: "ADMIN",
        description: `มอบหมาย Working Team โครงการ ${project.projectCode} (${namesLabel})`,
      },
      tx
    );

    const queuedAssignDeliveryIds = await persistNotificationsInTx(tx, {
      eventType: "ASSIGNED_WORKING_TEAM",
      projectId: project.projectId,
      projectCode: project.projectCode,
      projectName: project.projectName,
      cycleId: cycle.cycleId,
      reviewRoundId: reviewRound.reviewRoundId,
      workingTeamUserIds: uniqueIds,
      adminName: adminUser?.fullName || "ผู้ดูแลระบบ (Admin)",
      note: trimmedNote || null,
    });

    return queuedAssignDeliveryIds;
  }).then((deliveryIds) => {
    dispatchDeliveriesInBackground(deliveryIds);
  });

  return getAdminProjectDetail(projectId);
}

export async function returnProjectForRevision(
  projectId: string,
  adminUserId: string,
  note: string
) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }
  const trimmedNote = note.trim();
  if (!trimmedNote) {
    throw new HttpError(400, "กรุณาระบุหมายเหตุหรือสิ่งที่ต้องแก้ไข");
  }

  await prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
      where: { projectId, isActive: true },
      select: {
        projectId: true,
        projectCode: true,
        projectName: true,
        ownerId: true,
        cycles: {
          orderBy: { cycleNumber: "desc" },
          take: 1,
          select: {
            cycleId: true,
            currentStage: true,
            cycleStatus: true,
          },
        },
      },
    });

    if (!project) {
      throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
    }

    const cycle = project.cycles[0];
    if (!cycle) {
      throw new HttpError(400, "ไม่พบรอบการดำเนินงานของโครงการ");
    }

    await tx.$executeRaw`
      SELECT 1 FROM project_cycles WHERE cycle_id = ${cycle.cycleId}::uuid FOR UPDATE
    `;

    const lockedCycle = await tx.projectCycle.findUnique({
      where: { cycleId: cycle.cycleId },
      select: { currentStage: true, cycleStatus: true },
    });

    if (
      !lockedCycle ||
      lockedCycle.cycleStatus === "CLOSED" ||
      lockedCycle.cycleStatus === "ARCHIVED"
    ) {
      throw new HttpError(400, "โครงการนี้ถูกปิดไปแล้ว");
    }

    // Cancel any open review rounds so returning for revision never leaves stale active rounds
    await tx.reviewRound.updateMany({
      where: {
        cycleId: cycle.cycleId,
        status: { in: ["PENDING", "IN_PROGRESS"] },
      },
      data: {
        status: "CANCELLED",
        completedAt: new Date(),
      },
    });

    // If Admin returns from STUDY or CLOSED (awaiting close), move stage back to DO so owner can resubmit deliverables
    const targetStage =
      lockedCycle.currentStage === "STUDY" ||
      lockedCycle.currentStage === "CLOSED"
        ? "DO"
        : lockedCycle.currentStage;

    await tx.projectCycle.update({
      where: { cycleId: cycle.cycleId },
      data: {
        currentStage: targetStage,
        cycleStatus: "REVISION_REQUIRED",
      },
    });

    const statusHistory = await tx.statusHistory.create({
      data: {
        cycleId: cycle.cycleId,
        changedBy: adminUserId,
        actorRole: "ADMIN",
        oldStage: lockedCycle.currentStage,
        newStage: targetStage,
        oldStatus: lockedCycle.cycleStatus,
        newStatus: "REVISION_REQUIRED",
        actionLabel: "Admin ส่งกลับให้ผู้ดำเนินโครงการแก้ไข",
        changeReason: trimmedNote,
      },
      select: { statusHistoryId: true },
    });

    const adminUser = await tx.user.findUnique({
      where: { userId: adminUserId },
      select: { fullName: true },
    });

    await recordAuditLog(
      {
        userId: adminUserId,
        action: "REVIEW",
        category: "REVIEW",
        subType: "RETURN_REVISION",
        entityType: "PROJECT",
        entityId: project.projectId,
        actorName: adminUser?.fullName || "Admin",
        actorRole: "ADMIN",
        description: `ส่งกลับแก้ไขโครงการ ${project.projectCode}: ${trimmedNote}`,
      },
      tx
    );

    const queuedReturnDeliveryIds = await persistNotificationsInTx(tx, {
      eventType: "REVISION_REQUIRED",
      projectId: project.projectId,
      projectCode: project.projectCode,
      projectName: project.projectName,
      cycleId: cycle.cycleId,
      currentStage: targetStage,
      ownerUserId: project.ownerId,
      revisionSource: "ADMIN_RETURN",
      dedupRefId: statusHistory.statusHistoryId,
      actorName: adminUser?.fullName || "ผู้ดูแลระบบ (Admin)",
      reason: trimmedNote,
    });

    return queuedReturnDeliveryIds;
  }).then((deliveryIds) => {
    dispatchDeliveriesInBackground(deliveryIds);
  });

  return getAdminProjectDetail(projectId);
}

export async function closeAdminProject(
  projectId: string,
  adminUserId: string,
  note?: string,
  projectTypeId?: number,
  recommendedContests?: string[]
) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  await prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
      where: { projectId, isActive: true },
      select: {
        projectId: true,
        projectCode: true,
        projectName: true,
        projectTypeId: true,
        ownerId: true,
        cycles: {
          orderBy: { cycleNumber: "desc" },
          take: 1,
          select: {
            cycleId: true,
            currentStage: true,
            cycleStatus: true,
          },
        },
      },
    });

    if (!project) {
      throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
    }

    const cycle = project.cycles[0];
    if (!cycle) {
      throw new HttpError(400, "ไม่พบรอบการดำเนินงานของโครงการ");
    }

    await tx.$executeRaw`
      SELECT 1 FROM project_cycles WHERE cycle_id = ${cycle.cycleId}::uuid FOR UPDATE
    `;

    const lockedCycle = await tx.projectCycle.findUnique({
      where: { cycleId: cycle.cycleId },
      select: { currentStage: true, cycleStatus: true },
    });

    if (
      !lockedCycle ||
      lockedCycle.cycleStatus === "CLOSED" ||
      lockedCycle.cycleStatus === "ARCHIVED"
    ) {
      throw new HttpError(400, "โครงการนี้ถูกปิดไปแล้ว");
    }

    const readyToClose =
      (lockedCycle.currentStage === "CLOSED" &&
        lockedCycle.cycleStatus === "PENDING_REVIEW") ||
      (lockedCycle.currentStage === "STUDY" &&
        lockedCycle.cycleStatus === "APPROVED");

    if (!readyToClose) {
      throw new HttpError(
        400,
        "โครงการนี้ยังไม่ผ่านการประเมินครบถ้วน ไม่สามารถปิดโครงการได้"
      );
    }

    if (projectTypeId !== undefined) {
      const targetType = await tx.projectType.findFirst({
        where: { projectTypeId, isActive: true },
        select: { projectTypeId: true },
      });
      if (!targetType) {
        throw new HttpError(400, "ไม่พบประเภทโครงการที่เลือก");
      }
      if (project.projectTypeId !== targetType.projectTypeId) {
        await tx.project.update({
          where: { projectId: project.projectId },
          data: { projectTypeId: targetType.projectTypeId },
        });
      }
    }

    const sanitizedRecommendedContests = Array.isArray(recommendedContests)
      ? Array.from(
          new Set(
            recommendedContests
              .map((item) => item.trim())
              .filter((item) => item.length > 0)
          )
        )
      : [];

    const latestDoVersion = await tx.fileVersion.findFirst({
      where: {
        isLatest: true,
        projectFile: {
          cycleId: cycle.cycleId,
          fileStage: "DO",
          isActive: true,
        },
      },
      orderBy: [{ uploadedAt: "desc" }, { fileIndex: "asc" }],
      select: { versionId: true },
    });

    if (latestDoVersion) {
      await tx.fileVersion.updateMany({
        where: {
          isLatest: true,
          projectFile: {
            cycleId: cycle.cycleId,
            fileStage: "DO",
            isActive: true,
          },
        },
        data: { isFinalDeliverable: true },
      });
    }

    await tx.projectCycle.update({
      where: { cycleId: cycle.cycleId },
      data: {
        currentStage: "CLOSED",
        cycleStatus: "CLOSED",
        closedAt: new Date(),
        ...(latestDoVersion ? { finalVersionId: latestDoVersion.versionId } : {}),
        ...(recommendedContests !== undefined
          ? { recommendedContests: sanitizedRecommendedContests }
          : {}),
      },
    });

    await tx.statusHistory.create({
      data: {
        cycleId: cycle.cycleId,
        changedBy: adminUserId,
        actorRole: "ADMIN",
        oldStage: cycle.currentStage,
        newStage: "CLOSED",
        oldStatus: cycle.cycleStatus,
        newStatus: "CLOSED",
        actionLabel: "Admin ตรวจสอบความครบถ้วนและปิดโครงการ",
        changeReason: note?.trim() || "ตรวจสอบเอกสารครบถ้วนและปิดโครงการเรียบร้อย",
      },
    });

    const adminUser = await tx.user.findUnique({
      where: { userId: adminUserId },
      select: { fullName: true },
    });

    await recordAuditLog(
      {
        userId: adminUserId,
        action: "STAGE_CHANGE",
        category: "CONFIRM",
        subType: "CLOSE_PROJECT",
        entityType: "PROJECT",
        entityId: project.projectId,
        actorName: adminUser?.fullName || "Admin",
        actorRole: "ADMIN",
        description: `ตรวจสอบความครบถ้วนและปิดโครงการ ${project.projectCode}`,
      },
      tx
    );

    const queuedCloseDeliveryIds = await persistNotificationsInTx(tx, {
      eventType: "PROJECT_CLOSED",
      projectId: project.projectId,
      projectCode: project.projectCode,
      projectName: project.projectName,
      cycleId: cycle.cycleId,
      ownerUserId: project.ownerId,
      adminName: adminUser?.fullName || "ผู้ดูแลระบบ (Admin)",
      closingNote: note?.trim() || null,
      recommendedContests: sanitizedRecommendedContests,
    });

    return queuedCloseDeliveryIds;
  }).then((deliveryIds) => {
    dispatchDeliveriesInBackground(deliveryIds);
  });

  return getAdminProjectDetail(projectId);
}

export async function listEligibleProjectOwners(projectId: string) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const project = await prisma.project.findFirst({
    where: { projectId, isActive: true },
    select: {
      projectId: true,
      ownerId: true,
      members: {
        select: { userId: true, memberEmployeeId: true },
      },
    },
  });

  if (!project) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const memberUserIds = Array.from(
    new Set(
      project.members
        .map((m) => m.userId)
        .filter((id): id is string => Boolean(id))
    )
  );
  const memberEmployeeIds = Array.from(
    new Set(
      project.members
        .map((m) => m.memberEmployeeId)
        .filter((id): id is string => Boolean(id))
    )
  );

  if (memberUserIds.length === 0 && memberEmployeeIds.length === 0) {
    return [];
  }

  const orConditions = [
    ...(memberUserIds.length > 0 ? [{ userId: { in: memberUserIds } }] : []),
    ...(memberEmployeeIds.length > 0
      ? [{ employeeId: { in: memberEmployeeIds } }]
      : []),
  ];

  return prisma.user.findMany({
    where: {
      isActive: true,
      role: "USER",
      OR: orConditions,
    },
    orderBy: { fullName: "asc" },
    select: {
      userId: true,
      employeeId: true,
      fullName: true,
      email: true,
      phone: true,
      position: true,
      department: {
        select: { departmentName: true },
      },
    },
  });
}

export async function changeAdminProjectOwner(
  projectId: string,
  newOwnerId: string,
  adminUserId: string,
  reason?: string
) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }
  if (!UUID_REGEX.test(newOwnerId)) {
    throw new HttpError(400, "รหัสผู้ใช้งานไม่ถูกต้อง");
  }

  await prisma.$transaction(async (tx) => {
    const [project, newOwner, adminUser] = await Promise.all([
      tx.project.findFirst({
        where: { projectId, isActive: true },
        select: {
          projectId: true,
          projectCode: true,
          ownerId: true,
          owner: { select: { userId: true, fullName: true } },
          members: { select: { userId: true, memberEmployeeId: true } },
          cycles: {
            orderBy: { cycleNumber: "desc" },
            take: 1,
            select: {
              cycleId: true,
              currentStage: true,
              cycleStatus: true,
            },
          },
        },
      }),
      tx.user.findFirst({
        where: { userId: newOwnerId, isActive: true, role: "USER" },
        select: {
          userId: true,
          employeeId: true,
          fullName: true,
          phone: true,
        },
      }),
      tx.user.findUnique({
        where: { userId: adminUserId },
        select: { fullName: true },
      }),
    ]);

    if (!project) {
      throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
    }

    const latestCycleCheck = project.cycles[0];
    if (
      latestCycleCheck?.cycleStatus === "CLOSED" ||
      latestCycleCheck?.cycleStatus === "ARCHIVED"
    ) {
      throw new HttpError(
        400,
        "ไม่สามารถเปลี่ยนผู้ดำเนินโครงการของโครงการที่ปิดแล้วได้"
      );
    }

    if (!newOwner) {
      throw new HttpError(
        400,
        "ไม่พบบัญชีผู้ใช้งาน (USER) ที่พร้อมรับสิทธิ์เป็นผู้ดำเนินโครงการ"
      );
    }
    if (project.ownerId === newOwner.userId) {
      throw new HttpError(400, "ผู้ใช้งานนี้เป็นผู้ดำเนินโครงการอยู่แล้ว");
    }

    const isProjectMember = project.members.some(
      (m) =>
        m.userId === newOwner.userId ||
        (m.memberEmployeeId != null &&
          m.memberEmployeeId === newOwner.employeeId)
    );

    if (!isProjectMember) {
      throw new HttpError(
        400,
        "ผู้ดำเนินโครงการคนใหม่ต้องเป็นสมาชิกที่มีรายชื่ออยู่ในโครงการนี้เท่านั้น"
      );
    }

    await tx.project.update({
      where: { projectId },
      data: {
        ownerId: newOwner.userId,
        ...(newOwner.phone ? { contactPhone: newOwner.phone } : {}),
      },
    });

    await tx.projectMember.updateMany({
      where: {
        projectId,
        memberEmployeeId: newOwner.employeeId,
        userId: null,
      },
      data: { userId: newOwner.userId },
    });

    await tx.projectMember.updateMany({
      where: { projectId, isLeader: true },
      data: { isLeader: false },
    });

    await tx.projectMember.updateMany({
      where: {
        projectId,
        OR: [
          { userId: newOwner.userId },
          { memberEmployeeId: newOwner.employeeId },
        ],
      },
      data: { isLeader: true },
    });

    const trimmedReason = reason?.trim();
    const changeDescription = trimmedReason
      ? `เปลี่ยนผู้ดำเนินโครงการจาก ${project.owner.fullName} เป็น ${newOwner.fullName} (${trimmedReason})`
      : `เปลี่ยนผู้ดำเนินโครงการจาก ${project.owner.fullName} เป็น ${newOwner.fullName}`;

    const latestCycle = project.cycles[0];
    if (latestCycle) {
      await tx.statusHistory.create({
        data: {
          cycleId: latestCycle.cycleId,
          changedBy: adminUserId,
          actorRole: "ADMIN",
          oldStage: latestCycle.currentStage,
          newStage: latestCycle.currentStage,
          oldStatus: latestCycle.cycleStatus,
          newStatus: latestCycle.cycleStatus,
          actionLabel: "เปลี่ยนผู้ดำเนินโครงการ",
          changeReason: changeDescription,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: "UPDATE",
        category: "ADMIN",
        subType: "CHANGE_OWNER",
        entityType: "PROJECT",
        entityId: projectId,
        actorNameSnapshot: adminUser?.fullName || "Admin",
        actorRole: "ADMIN",
        description: `[${project.projectCode}] ${changeDescription}`,
      },
    });
  });

  return getAdminProjectDetail(projectId);
}


export async function listAdminProjects(pagination?: {
  enabled: boolean;
  skip: number;
  limit: number;
}) {
  const where = { isActive: true };
  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      ...(pagination?.enabled ? { skip: pagination.skip, take: pagination.limit } : {}),
      select: {
      projectId: true,
      projectCode: true,
      projectName: true,
      createdAt: true,
      updatedAt: true,
      projectType: {
        select: { projectTypeId: true, typeName: true },
      },
      department: {
        select: { departmentId: true, departmentName: true },
      },
      owner: {
        select: { userId: true, fullName: true, employeeId: true },
      },
      _count: {
        select: { members: true },
      },
      cycles: {
        orderBy: { cycleNumber: "desc" },
        take: 1,
        select: {
          cycleId: true,
          cycleNumber: true,
          currentStage: true,
          cycleStatus: true,
          fiscalYear: true,
          planSummary: true,
          contestEligible: true,
          recommendedContests: true,
          startedAt: true,
          closedAt: true,
          createdAt: true,
          updatedAt: true,
          finalProgramLevelConfig: {
            select: {
              levelCode: true,
              levelLabel: true,
              passesTwoThirdsRule: true,
            },
          },
          approvedReviewRound: {
            select: {
              averageTotalScore: true,
              maxTotalScore: true,
            },
          },
          _count: {
            select: {
              workingTeams: { where: { isActive: true } },
              statusHistories: true,
            },
          },
          statusHistories: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              actionLabel: true,
              createdAt: true,
              changedByUser: {
                select: {
                  fullName: true,
                },
              },
            },
          },
        },
      },
      },
    }),
    pagination?.enabled ? prisma.project.count({ where }) : Promise.resolve(0),
  ]);

  const items = projects.map(({ cycles, _count, ...project }) => {
    const cycle = cycles[0] ?? null;

    return {
      ...project,
      memberCount: _count.members,
      latestCycle: cycle
        ? {
            cycleId: cycle.cycleId,
            cycleNumber: cycle.cycleNumber,
            currentStage: cycle.currentStage,
            cycleStatus: cycle.cycleStatus,
            fiscalYear: cycle.fiscalYear,
            planSummary: cycle.planSummary,
            contestEligible: cycle.contestEligible,
            startedAt: cycle.startedAt,
            closedAt: cycle.closedAt,
            createdAt: cycle.createdAt,
            updatedAt: cycle.updatedAt,
            workingTeamCount: cycle._count.workingTeams,
            statusHistoryCount: cycle._count.statusHistories,
            latestHistory: cycle.statusHistories[0]
              ? {
                  actionLabel: cycle.statusHistories[0].actionLabel,
                  actorName:
                    cycle.statusHistories[0].changedByUser?.fullName ??
                    "ระบบอัตโนมัติ",
                  createdAt: cycle.statusHistories[0].createdAt,
                }
              : null,
            averageTotalScore:
              cycle.approvedReviewRound?.averageTotalScore != null
                ? Number(cycle.approvedReviewRound.averageTotalScore)
                : null,
            maxTotalScore:
              cycle.approvedReviewRound?.maxTotalScore != null
                ? Number(cycle.approvedReviewRound.maxTotalScore)
                : null,
            finalProgramLevel: cycle.finalProgramLevelConfig ?? null,
          }
        : null,
    };
  });

  return { items, total: pagination?.enabled ? total : items.length };
}
