import prisma from "../../config/prisma.js";
import { HttpError } from "../../utils/httpError.js";

export async function listActiveDepartments() {
  return prisma.department.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { departmentId: "asc" }],
  });
}

export async function createDepartment(departmentNameRaw?: string) {
  const departmentName = (departmentNameRaw ?? "").trim().replace(/\s+/g, " ");

  if (!departmentName) {
    throw new HttpError(400, "กรุณาระบุชื่อแผนก");
  }

  if (departmentName.length > 150) {
    throw new HttpError(400, "ชื่อแผนกต้องไม่เกิน 150 ตัวอักษร");
  }

  const existing = await prisma.department.findFirst({
    where: {
      departmentName: {
        equals: departmentName,
        mode: "insensitive",
      },
    },
  });

  if (existing) {
    if (existing.isActive) {
      throw new HttpError(409, "ชื่อแผนกนี้มีอยู่ในระบบแล้ว");
    }

    return prisma.department.update({
      where: { departmentId: existing.departmentId },
      data: { isActive: true },
    });
  }

  const aggregate = await prisma.department.aggregate({
    _max: { sortOrder: true, departmentId: true },
  });

  const nextSortOrder = (aggregate._max.sortOrder ?? 0) + 1;
  const nextNumber = (aggregate._max.departmentId ?? 0) + 1;
  const departmentCode = `DEPT-${String(nextNumber).padStart(3, "0")}-${Date.now()
    .toString(36)
    .slice(-4)
    .toUpperCase()}`;

  return prisma.department.create({
    data: {
      departmentName,
      departmentCode,
      sortOrder: nextSortOrder,
      isActive: true,
    },
  });
}

export async function removeDepartment(departmentIdRaw: string) {
  const departmentId = Number(departmentIdRaw);
  if (!Number.isInteger(departmentId) || departmentId <= 0) {
    throw new HttpError(400, "รหัสแผนกไม่ถูกต้อง");
  }

  const existing = await prisma.department.findUnique({
    where: { departmentId },
    include: {
      _count: {
        select: { users: true, projects: true },
      },
    },
  });

  if (!existing || !existing.isActive) {
    throw new HttpError(404, "ไม่พบแผนกในระบบ");
  }

  const isInUse = existing._count.users > 0 || existing._count.projects > 0;

  if (isInUse) {
    await prisma.department.update({
      where: { departmentId },
      data: { isActive: false },
    });
  } else {
    await prisma.department.delete({
      where: { departmentId },
    });
  }

  return { departmentId };
}
