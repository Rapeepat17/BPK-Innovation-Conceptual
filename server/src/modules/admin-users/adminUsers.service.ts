import bcrypt from "bcryptjs";
import prisma from "../../config/prisma.js";
import type { UserRole } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";

const VALID_ROLES: readonly UserRole[] = ["USER", "ADMIN", "WORKING_TEAM"];

const USER_SELECT = {
  userId: true,
  departmentId: true,
  employeeId: true,
  username: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  position: true,
  specialty: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  department: {
    select: {
      departmentId: true,
      departmentCode: true,
      departmentName: true,
    },
  },
  _count: {
    select: {
      ownedProjects: true,
    },
  },
} as const;

type SelectedUser = {
  userId: string;
  departmentId: number;
  employeeId: string;
  username: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  position: string | null;
  specialty: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  department: {
    departmentId: number;
    departmentCode: string;
    departmentName: string;
  };
  _count: {
    ownedProjects: number;
  };
};

export interface CreateAdminUserInput {
  employeeId?: string;
  fullName?: string;
  email?: string;
  password?: string;
  departmentId?: number | string;
  phone?: string;
  position?: string;
  specialty?: string;
  role?: UserRole;
}

export interface UpdateAdminUserInput {
  fullName?: string;
  email?: string;
  phone?: string;
  departmentId?: number | string;
  position?: string;
  specialty?: string;
  role?: UserRole;
  password?: string;
}

function formatAdminUser(user: SelectedUser) {
  const { _count, ...rest } = user;
  return {
    ...rest,
    projectCount: _count.ownedProjects,
  };
}

function isValidRole(role: unknown): role is UserRole {
  return typeof role === "string" && VALID_ROLES.includes(role as UserRole);
}

async function assertActiveDepartment(departmentId: number | string): Promise<number> {
  const parsed = Number(departmentId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, "หน่วยงานที่เลือกไม่ถูกต้อง");
  }

  const department = await prisma.department.findUnique({
    where: { departmentId: parsed },
  });

  if (!department || !department.isActive) {
    throw new HttpError(400, "ไม่พบหน่วยงานที่เลือกหรือหน่วยงานถูกปิดใช้งาน");
  }

  return parsed;
}

export async function listAdminUsers(pagination?: {
  enabled: boolean;
  skip: number;
  limit: number;
}) {
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      select: USER_SELECT,
      orderBy: { createdAt: "desc" },
      ...(pagination?.enabled ? { skip: pagination.skip, take: pagination.limit } : {}),
    }),
    pagination?.enabled ? prisma.user.count() : Promise.resolve(0),
  ]);
  const items = users.map(formatAdminUser);
  return { items, total: pagination?.enabled ? total : items.length };
}

export async function createAdminUser(input: CreateAdminUserInput) {
  const {
    employeeId,
    fullName,
    email,
    password,
    departmentId,
    phone,
    position,
    specialty,
    role = "USER",
  } = input;

  if (!employeeId || !fullName || !email || !password || !departmentId) {
    throw new HttpError(400, "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
  }

  const normalizedEmployeeId = employeeId.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmployeeId.length > 10) {
    throw new HttpError(400, "รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร");
  }

  if (password.length < 6) {
    throw new HttpError(400, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
  }

  if (!isValidRole(role)) {
    throw new HttpError(400, "บทบาทผู้ใช้งานไม่ถูกต้อง");
  }

  const parsedDepartmentId = await assertActiveDepartment(departmentId);

  const [existingEmployee, existingUsername, existingEmail] = await Promise.all([
    prisma.user.findUnique({ where: { employeeId: normalizedEmployeeId } }),
    prisma.user.findUnique({ where: { username: normalizedEmployeeId } }),
    prisma.user.findUnique({ where: { email: normalizedEmail } }),
  ]);

  if (existingEmployee) {
    throw new HttpError(409, "รหัสพนักงานนี้มีอยู่ในระบบแล้ว");
  }

  if (existingUsername) {
    throw new HttpError(409, "Username นี้มีอยู่ในระบบแล้ว");
  }

  if (existingEmail) {
    throw new HttpError(409, "อีเมลนี้มีอยู่ในระบบแล้ว");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const created = await prisma.user.create({
    data: {
      employeeId: normalizedEmployeeId,
      username: normalizedEmployeeId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      departmentId: parsedDepartmentId,
      phone: phone?.trim() || null,
      position: position?.trim() || null,
      specialty: specialty?.trim() || null,
      role,
    },
    select: USER_SELECT,
  });

  return formatAdminUser(created);
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateAdminUser(
  userId: string,
  input: UpdateAdminUserInput,
  actorUserId?: string
) {
  if (!UUID_REGEX.test(userId)) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }
  const { fullName, email, phone, departmentId, position, specialty, role, password } =
    input;

  const existingUser = await prisma.user.findUnique({ where: { userId } });
  if (!existingUser) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }

  if (role !== undefined) {
    if (!isValidRole(role)) {
      throw new HttpError(400, "บทบาทผู้ใช้งานไม่ถูกต้อง");
    }
    if (actorUserId === userId && role !== existingUser.role) {
      throw new HttpError(400, "ไม่สามารถเปลี่ยนบทบาทของบัญชีที่กำลังใช้งานอยู่ได้");
    }
  }

  const parsedDepartmentId =
    departmentId !== undefined ? await assertActiveDepartment(departmentId) : undefined;

  let normalizedEmail: string | undefined;
  if (email !== undefined) {
    normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new HttpError(400, "กรุณาระบุอีเมลให้ถูกต้อง");
    }
    if (normalizedEmail !== existingUser.email) {
      const emailOwner = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (emailOwner) {
        throw new HttpError(409, "อีเมลนี้มีอยู่ในระบบแล้ว");
      }
    }
  }

  let passwordHash: string | undefined;
  if (password && password.trim().length > 0) {
    if (password.length < 6) {
      throw new HttpError(400, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
    }
    passwordHash = await bcrypt.hash(password, 10);
  }

  if (fullName !== undefined && !String(fullName).trim()) {
    throw new HttpError(400, "ชื่อ-นามสกุลต้องไม่เป็นค่าว่าง");
  }

  const updated = await prisma.user.update({
    where: { userId },
    data: {
      ...(fullName !== undefined ? { fullName: String(fullName).trim() } : {}),
      ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
      ...(phone !== undefined ? { phone: phone ? String(phone).trim() || null : null } : {}),
      ...(parsedDepartmentId !== undefined ? { departmentId: parsedDepartmentId } : {}),
      ...(position !== undefined
        ? { position: position ? String(position).trim() || null : null }
        : {}),
      ...(specialty !== undefined
        ? { specialty: specialty ? String(specialty).trim() || null : null }
        : {}),
      ...(role !== undefined ? { role } : {}),
      ...(passwordHash !== undefined ? { passwordHash } : {}),
    },
    select: USER_SELECT,
  });

  return formatAdminUser(updated);
}

export async function changeAdminUserRole(
  userId: string,
  role: unknown,
  actorUserId?: string
) {
  if (!UUID_REGEX.test(userId)) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }
  if (!isValidRole(role)) {
    throw new HttpError(400, "บทบาทผู้ใช้งานไม่ถูกต้อง");
  }

  if (actorUserId === userId) {
    throw new HttpError(400, "ไม่สามารถเปลี่ยนบทบาทของบัญชีที่กำลังใช้งานอยู่ได้");
  }

  const existingUser = await prisma.user.findUnique({ where: { userId } });
  if (!existingUser) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }

  const updated = await prisma.user.update({
    where: { userId },
    data: { role },
    select: USER_SELECT,
  });

  return formatAdminUser(updated);
}

export async function changeAdminUserStatus(
  userId: string,
  isActive: unknown,
  actorUserId?: string
) {
  if (!UUID_REGEX.test(userId)) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }
  if (typeof isActive !== "boolean") {
    throw new HttpError(400, "สถานะบัญชีไม่ถูกต้อง");
  }

  if (actorUserId === userId && !isActive) {
    throw new HttpError(400, "ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้");
  }

  const existingUser = await prisma.user.findUnique({ where: { userId } });
  if (!existingUser) {
    throw new HttpError(404, "ไม่พบบัญชีผู้ใช้ในระบบ");
  }

  const updated = await prisma.user.update({
    where: { userId },
    data: { isActive },
    select: USER_SELECT,
  });

  return formatAdminUser(updated);
}
