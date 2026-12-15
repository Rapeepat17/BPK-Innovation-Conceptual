import { Prisma, type ScoreType } from "../../generated/prisma/client.js";
import prisma from "../../config/prisma.js";

export interface RatingOptionDto {
  label: string;
  score: number;
}

export interface CriterionItemDto {
  criterionId?: number;
  criterionCode: string;
  criterionName: string;
  description: string | null;
  maxScore: number;
  scoreType: ScoreType;
  ratingOptions?: RatingOptionDto[] | null;
  sortOrder: number;
}

export interface CriterionSectionDto {
  criterionId?: number;
  criterionCode: string;
  criterionName: string;
  description: string | null;
  maxScore: number;
  scoreType: ScoreType;
  sortOrder: number;
  items: CriterionItemDto[];
}

export const DEFAULT_RATING_OPTIONS: RatingOptionDto[] = [
  { label: "ดีมาก", score: 20 },
  { label: "ดี", score: 15 },
  { label: "ปานกลาง", score: 10 },
  { label: "ควรปรับปรุง", score: 5 },
];

export const DEFAULT_CRITERIA_SECTIONS: CriterionSectionDto[] = [
  {
    criterionCode: "SEC_QUALITY_5",
    criterionName: "เกณฑ์ประเมินผลงานคุณภาพ 5 ด้าน (Working Team)",
    description:
      "กำหนดคำอธิบาย คะแนนสูงสุด และลำดับการแสดงผลสำหรับขั้นตอน STUDY - ประเมินคะแนน",
    maxScore: 100,
    scoreType: "NUMERIC",
    sortOrder: 1,
    items: [
      {
        criterionCode: "CRIT_VALUE",
        criterionName: "Value (คุณค่าต่อผู้ป่วยและองค์กร)",
        description:
          "ความคุ้มค่าและผลกระทบเชิงบวกต่อคุณภาพบริการและความปลอดภัยผู้ป่วย",
        maxScore: 20,
        scoreType: "NUMERIC",
        ratingOptions: DEFAULT_RATING_OPTIONS,
        sortOrder: 1,
      },
      {
        criterionCode: "CRIT_ACCEPTABLE",
        criterionName: "Acceptable (การยอมรับจากผู้เกี่ยวข้อง)",
        description: "ความสอดคล้องกับมาตรฐานวิชาชีพและการยอมรับจากทีมสหสาขาวิชาชีพ",
        maxScore: 20,
        scoreType: "NUMERIC",
        ratingOptions: DEFAULT_RATING_OPTIONS,
        sortOrder: 2,
      },
      {
        criterionCode: "CRIT_SUITABLE",
        criterionName: "Suitable (ความเหมาะสมกับบริบท)",
        description: "ความเหมาะสมของแนวทางแก้ไขปัญหาต่อบริบทของหน่วยงานและโรงพยาบาล",
        maxScore: 20,
        scoreType: "NUMERIC",
        ratingOptions: DEFAULT_RATING_OPTIONS,
        sortOrder: 3,
      },
      {
        criterionCode: "CRIT_FEASIBLE",
        criterionName: "Feasible (ความเป็นไปได้ในการปฏิบัติ)",
        description: "ความสามารถในการนำไปใช้จริงด้วยทรัพยากรและระยะเวลาที่มีอยู่",
        maxScore: 20,
        scoreType: "NUMERIC",
        ratingOptions: DEFAULT_RATING_OPTIONS,
        sortOrder: 4,
      },
      {
        criterionCode: "CRIT_ENDURING",
        criterionName: "Enduring (ความยั่งยืนและการขยายผล)",
        description: "ความต่อเนื่องหลังสิ้นสุดโครงการและศักยภาพในการขยายผลสู่หน่วยงานอื่น",
        maxScore: 20,
        scoreType: "NUMERIC",
        ratingOptions: DEFAULT_RATING_OPTIONS,
        sortOrder: 5,
      },
    ],
  },
];

async function queryActiveSections(): Promise<CriterionSectionDto[]> {
  const rows = await prisma.evaluationCriterion.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { criterionId: "asc" }],
  });

  const sections = rows.filter((r) => r.parentCriterionId === null);
  const childrenByParent = new Map<number, typeof rows>();

  for (const row of rows) {
    if (row.parentCriterionId !== null) {
      const list = childrenByParent.get(row.parentCriterionId) ?? [];
      list.push(row);
      childrenByParent.set(row.parentCriterionId, list);
    }
  }

  return sections.map((sec) => {
    const children = (childrenByParent.get(sec.criterionId) ?? []).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.criterionId - b.criterionId
    );
    const computedMax =
      children.length > 0
        ? children.reduce((sum, c) => sum + Number(c.maxScore), 0)
        : Number(sec.maxScore);

    return {
      criterionId: sec.criterionId,
      criterionCode: sec.criterionCode,
      criterionName: sec.criterionName,
      description: sec.description,
      maxScore: computedMax,
      scoreType: sec.scoreType,
      sortOrder: sec.sortOrder,
      items: children.map((c) => ({
        criterionId: c.criterionId,
        criterionCode: c.criterionCode,
        criterionName: c.criterionName,
        description: c.description,
        maxScore: Number(c.maxScore),
        scoreType: c.scoreType,
        ratingOptions: Array.isArray(c.ratingOptions)
          ? (c.ratingOptions as unknown as RatingOptionDto[])
          : null,
        sortOrder: c.sortOrder,
      })),
    };
  });
}

export async function listEvaluationCriteria(): Promise<CriterionSectionDto[]> {
  const existingCount = await prisma.evaluationCriterion.count();
  if (existingCount === 0) {
    return saveEvaluationCriteria(DEFAULT_CRITERIA_SECTIONS);
  }
  return queryActiveSections();
}

export async function saveEvaluationCriteria(
  sections: CriterionSectionDto[]
): Promise<CriterionSectionDto[]> {
  await prisma.$transaction(async (tx) => {
    const keepIds: number[] = [];

    for (let sIdx = 0; sIdx < sections.length; sIdx += 1) {
      const sec = sections[sIdx];
      const secName = sec.criterionName.trim() || `หัวข้อประเมินที่ ${sIdx + 1}`;
      const secScoreType: ScoreType =
        sec.scoreType === "RATING" ? "RATING" : "NUMERIC";
      const secMaxScore = sec.items.reduce((sum, item) => {
        const opts = Array.isArray(item.ratingOptions) ? item.ratingOptions : [];
        const itemMax =
          secScoreType === "RATING" && opts.length > 0
            ? Math.max(...opts.map((o) => Math.max(0, Number(o.score) || 0)))
            : Math.max(0, Number(item.maxScore) || 0);
        return sum + itemMax;
      }, 0);
      const secCode =
        sec.criterionCode?.trim() ||
        `SEC_${Date.now()}_${sIdx + 1}_${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      let parentId: number;

      if (sec.criterionId) {
        const existing = await tx.evaluationCriterion.findUnique({
          where: { criterionId: sec.criterionId },
          select: { criterionId: true },
        });
        if (existing) {
          await tx.evaluationCriterion.update({
            where: { criterionId: sec.criterionId },
            data: {
              parentCriterionId: null,
              criterionName: secName.slice(0, 150),
              description: sec.description?.trim() || null,
              maxScore: secMaxScore,
              scoreType: secScoreType,
              sortOrder: sIdx + 1,
              isActive: true,
            },
          });
          parentId = sec.criterionId;
        } else {
          const created = await tx.evaluationCriterion.create({
            data: {
              parentCriterionId: null,
              criterionCode: secCode.slice(0, 50),
              criterionName: secName.slice(0, 150),
              description: sec.description?.trim() || null,
              maxScore: secMaxScore,
              scoreType: secScoreType,
              sortOrder: sIdx + 1,
              isActive: true,
            },
          });
          parentId = created.criterionId;
        }
      } else {
        const created = await tx.evaluationCriterion.upsert({
          where: { criterionCode: secCode.slice(0, 50) },
          update: {
            parentCriterionId: null,
            criterionName: secName.slice(0, 150),
            description: sec.description?.trim() || null,
            maxScore: secMaxScore,
            scoreType: secScoreType,
            sortOrder: sIdx + 1,
            isActive: true,
          },
          create: {
            parentCriterionId: null,
            criterionCode: secCode.slice(0, 50),
            criterionName: secName.slice(0, 150),
            description: sec.description?.trim() || null,
            maxScore: secMaxScore,
            scoreType: secScoreType,
            sortOrder: sIdx + 1,
            isActive: true,
          },
        });
        parentId = created.criterionId;
      }

      keepIds.push(parentId);

      for (let iIdx = 0; iIdx < sec.items.length; iIdx += 1) {
        const item = sec.items[iIdx];
        const itemName =
          item.criterionName.trim() || `เกณฑ์ประเมินที่ ${iIdx + 1}`;
        const sanitizedOptions: RatingOptionDto[] | null = Array.isArray(
          item.ratingOptions
        )
          ? item.ratingOptions.map((opt) => ({
              label: String(opt.label || "").trim() || "ระดับ",
              score: Math.max(0, Number(opt.score) || 0),
            }))
          : null;
        const itemMax =
          secScoreType === "RATING" &&
          sanitizedOptions &&
          sanitizedOptions.length > 0
            ? Math.max(...sanitizedOptions.map((o) => o.score))
            : Math.max(0, Number(item.maxScore) || 0);
        const ratingOptionsValue =
          sanitizedOptions && sanitizedOptions.length > 0
            ? (sanitizedOptions as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull;
        const itemCode =
          item.criterionCode?.trim() ||
          `CRIT_${Date.now()}_${sIdx + 1}_${iIdx + 1}_${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

        let itemId: number;

        if (item.criterionId) {
          const existingItem = await tx.evaluationCriterion.findUnique({
            where: { criterionId: item.criterionId },
            select: { criterionId: true },
          });
          if (existingItem) {
            await tx.evaluationCriterion.update({
              where: { criterionId: item.criterionId },
              data: {
                parentCriterionId: parentId,
                criterionName: itemName.slice(0, 150),
                description: item.description?.trim() || null,
                maxScore: itemMax,
                scoreType: secScoreType,
                ratingOptions: ratingOptionsValue,
                sortOrder: iIdx + 1,
                isActive: true,
              },
            });
            itemId = item.criterionId;
          } else {
            const createdItem = await tx.evaluationCriterion.create({
              data: {
                parentCriterionId: parentId,
                criterionCode: itemCode.slice(0, 50),
                criterionName: itemName.slice(0, 150),
                description: item.description?.trim() || null,
                maxScore: itemMax,
                scoreType: secScoreType,
                ratingOptions: ratingOptionsValue,
                sortOrder: iIdx + 1,
                isActive: true,
              },
            });
            itemId = createdItem.criterionId;
          }
        } else {
          const createdItem = await tx.evaluationCriterion.upsert({
            where: { criterionCode: itemCode.slice(0, 50) },
            update: {
              parentCriterionId: parentId,
              criterionName: itemName.slice(0, 150),
              description: item.description?.trim() || null,
              maxScore: itemMax,
              scoreType: secScoreType,
              ratingOptions: ratingOptionsValue,
              sortOrder: iIdx + 1,
              isActive: true,
            },
            create: {
              parentCriterionId: parentId,
              criterionCode: itemCode.slice(0, 50),
              criterionName: itemName.slice(0, 150),
              description: item.description?.trim() || null,
              maxScore: itemMax,
              scoreType: secScoreType,
              ratingOptions: ratingOptionsValue,
              sortOrder: iIdx + 1,
              isActive: true,
            },
          });
          itemId = createdItem.criterionId;
        }

        keepIds.push(itemId);
      }
    }

    const removedWhere =
      keepIds.length > 0 ? { criterionId: { notIn: keepIds } } : {};

    await tx.evaluationCriterion.deleteMany({
      where: {
        ...removedWhere,
        reviewScores: { none: {} },
      },
    });

    await tx.evaluationCriterion.updateMany({
      where: removedWhere,
      data: { isActive: false },
    });
  });

  return queryActiveSections();
}

export async function resetEvaluationCriteria(): Promise<CriterionSectionDto[]> {
  return saveEvaluationCriteria(DEFAULT_CRITERIA_SECTIONS);
}
