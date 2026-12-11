import prisma from "../../config/prisma.js";

export async function listActiveDepartments() {
  return prisma.department.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { departmentId: "asc" }],
  });
}

export async function listActiveProjectTypes() {
  return prisma.projectType.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { projectTypeId: "asc" }],
  });
}

export async function listActiveEvaluationCriteria() {
  return prisma.evaluationCriterion.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function listActiveProgramLevels() {
  return prisma.programLevelConfig.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function listActiveHeroBanners() {
  return prisma.heroBanner.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      bannerId: true,
      title: true,
      altText: true,
      imageUrl: true,
      sortOrder: true,
    },
  });
}
