import prisma from "../../config/prisma.js";
import { HttpError } from "../../utils/httpError.js";

export async function listActiveProjectTypes() {
  return prisma.projectType.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { projectTypeId: "asc" }],
  });
}

export async function createProjectType(typeNameRaw?: string) {
  const typeName = (typeNameRaw ?? "").trim().replace(/\s+/g, " ");

  if (!typeName) {
    throw new HttpError(400, "กรุณาระบุชื่อประเภทโครงการ");
  }

  if (typeName.length > 150) {
    throw new HttpError(400, "ชื่อประเภทโครงการต้องไม่เกิน 150 ตัวอักษร");
  }

  const existing = await prisma.projectType.findFirst({
    where: {
      typeName: {
        equals: typeName,
        mode: "insensitive",
      },
    },
  });

  if (existing) {
    if (existing.isActive) {
      throw new HttpError(409, "ประเภทโครงการนี้มีอยู่ในระบบแล้ว");
    }

    return prisma.projectType.update({
      where: { projectTypeId: existing.projectTypeId },
      data: { isActive: true },
    });
  }

  const aggregate = await prisma.projectType.aggregate({
    _max: { sortOrder: true, projectTypeId: true },
  });

  const nextSortOrder = (aggregate._max.sortOrder ?? 0) + 1;
  const nextNumber = (aggregate._max.projectTypeId ?? 0) + 1;
  const typeCode = `TYPE-${String(nextNumber).padStart(3, "0")}-${Date.now()
    .toString(36)
    .slice(-4)
    .toUpperCase()}`;

  return prisma.projectType.create({
    data: {
      typeName,
      typeCode,
      sortOrder: nextSortOrder,
      isActive: true,
    },
  });
}

export async function removeProjectType(projectTypeIdRaw: string) {
  const projectTypeId = Number(projectTypeIdRaw);
  if (!Number.isInteger(projectTypeId) || projectTypeId <= 0) {
    throw new HttpError(400, "รหัสประเภทโครงการไม่ถูกต้อง");
  }

  const existing = await prisma.projectType.findUnique({
    where: { projectTypeId },
    include: {
      _count: {
        select: { projects: true },
      },
    },
  });

  if (!existing || !existing.isActive) {
    throw new HttpError(404, "ไม่พบประเภทโครงการในระบบ");
  }

  if (existing._count.projects > 0) {
    await prisma.projectType.update({
      where: { projectTypeId },
      data: { isActive: false },
    });
  } else {
    await prisma.projectType.delete({
      where: { projectTypeId },
    });
  }

  return { projectTypeId };
}
