import type { Prisma, PrismaClient, UserRole } from "../../../generated/prisma/index.js";
import { loadMailConfig } from "../config/mail.config.js";
import type { ResolvedRecipient } from "../types/notification.types.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkIsBlockedOrInvalidEmail(
  email: string,
  blockedDomains: string[]
): boolean {
  const cleaned = email.trim().toLowerCase();
  if (!BASIC_EMAIL_REGEX.test(cleaned)) return true;
  const domain = cleaned.split("@")[1] || "";
  return blockedDomains.some(
    (blocked) => domain === blocked || domain.endsWith(`.${blocked}`)
  );
}

function mapUsersToRecipients(
  users: Array<{
    userId: string;
    fullName: string;
    email: string;
    role: UserRole;
  }>
): ResolvedRecipient[] {
  const { blockedDomains } = loadMailConfig();
  const seen = new Set<string>();
  const result: ResolvedRecipient[] = [];

  for (const u of users) {
    if (seen.has(u.userId)) continue;
    seen.add(u.userId);
    result.push({
      userId: u.userId,
      fullName: u.fullName,
      email: u.email.trim(),
      role: u.role,
      isBlockedDomain: checkIsBlockedOrInvalidEmail(u.email, blockedDomains),
    });
  }

  return result;
}

/**
 * ดึงรายชื่อผู้ดูแลระบบ (ADMIN) ที่ยังเปิดใช้งานทั้งหมด
 */
export async function resolveActiveAdmins(
  db: DbClient
): Promise<ResolvedRecipient[]> {
  const admins = await db.user.findMany({
    where: { role: "ADMIN", isActive: true },
    select: { userId: true, fullName: true, email: true, role: true },
  });
  return mapUsersToRecipients(admins);
}

/**
 * ดึงข้อมูลผู้ใช้งานตามรายการ userId (เฉพาะบัญชีที่ยัง isActive = true)
 */
export async function resolveUsersByIds(
  db: DbClient,
  userIds: string[],
  expectedRole?: UserRole
): Promise<ResolvedRecipient[]> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const users = await db.user.findMany({
    where: {
      userId: { in: uniqueIds },
      isActive: true,
      ...(expectedRole ? { role: expectedRole } : {}),
    },
    select: { userId: true, fullName: true, email: true, role: true },
  });
  return mapUsersToRecipients(users);
}

/**
 * ดึงเจ้าของโครงการ (และสมาชิกในทีมที่มีบัญชีในระบบ กรณีระบุ includeMembers = true)
 */
export async function resolveProjectOwnerAndMembers(
  db: DbClient,
  params: {
    projectId: string;
    ownerUserId: string;
    includeMembers?: boolean;
  }
): Promise<ResolvedRecipient[]> {
  if (!params.includeMembers) {
    return resolveUsersByIds(db, [params.ownerUserId]);
  }

  const members = await db.projectMember.findMany({
    where: { projectId: params.projectId },
    select: { userId: true, memberEmployeeId: true },
  });

  const userIds = new Set<string>([params.ownerUserId]);
  const employeeIds = new Set<string>();

  for (const m of members) {
    if (m.userId) userIds.add(m.userId);
    if (m.memberEmployeeId) employeeIds.add(m.memberEmployeeId);
  }

  const users = await db.user.findMany({
    where: {
      isActive: true,
      OR: [
        { userId: { in: Array.from(userIds) } },
        ...(employeeIds.size > 0
          ? [{ employeeId: { in: Array.from(employeeIds) } }]
          : []),
      ],
    },
    select: { userId: true, fullName: true, email: true, role: true },
  });

  return mapUsersToRecipients(users);
}
