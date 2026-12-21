import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import type { User } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";
import { recordAuditLog } from "../../utils/auditLog.js";

const JWT_SECRET = process.env.JWT_SECRET || "bpk-innovation-dev-secret-key-2026";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

const USER_DEPARTMENT_SELECT = {
  departmentId: true,
  departmentCode: true,
  departmentName: true,
} as const;

export interface RegisterInput {
  employeeId?: string;
  fullName?: string;
  email?: string;
  password?: string;
  passwordHint?: string;
  departmentId?: number | string;
  phone?: string;
  position?: string;
  specialty?: string;
}

export interface LoginInput {
  employeeId?: string;
  identifier?: string;
  password?: string;
}

interface RequestMeta {
  ipAddress: string | null;
  userAgent: string | null;
}

function signToken(user: Pick<User, "userId" | "employeeId" | "role">): string {
  return jwt.sign(
    { userId: user.userId, employeeId: user.employeeId, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function sanitizeUser<T extends { passwordHash?: string }>(user: T): Omit<T, "passwordHash"> {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function registerUser(input: RegisterInput, meta: RequestMeta) {
  const {
    employeeId,
    fullName,
    email,
    password,
    passwordHint,
    departmentId,
    phone,
    position,
    specialty,
  } = input;

  if (!employeeId || !fullName || !email || !password || !departmentId || !phone || !position) {
    throw new HttpError(400, "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedEmployeeId = employeeId.trim();

  if (normalizedEmployeeId.length > 10) {
    throw new HttpError(400, "รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร");
  }

  if (password.length < 6) {
    throw new HttpError(400, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: normalizedEmail },
        { employeeId: normalizedEmployeeId },
        { username: normalizedEmployeeId },
      ],
    },
    select: { email: true, employeeId: true, username: true },
  });

  if (existing) {
    const conflictLabel =
      existing.email === normalizedEmail
        ? "อีเมลนี้"
        : existing.employeeId === normalizedEmployeeId
        ? "รหัสพนักงานนี้"
        : "Username นี้";
    throw new HttpError(409, `${conflictLabel}ถูกใช้งานแล้ว`);
  }

  const department = await prisma.department.findUnique({
    where: { departmentId: Number(departmentId) },
  });
  if (!department || !department.isActive) {
    throw new HttpError(400, "ไม่พบหน่วยงานที่เลือก หรือหน่วยงานนี้ถูกปิดใช้งาน");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      employeeId: normalizedEmployeeId,
      username: normalizedEmployeeId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      passwordHint: passwordHint?.trim() || null,
      departmentId: department.departmentId,
      phone: phone.trim(),
      position: position.trim(),
      specialty: specialty ? specialty.trim() : null,
      role: "USER",
    },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.userId,
      action: "CREATE",
      category: "AUTH",
      subType: "REGISTER",
      entityType: "USER",
      entityId: user.userId,
      actorNameSnapshot: user.fullName,
      actorRole: user.role,
      description: `User registered: ${user.employeeId}`,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });

  return {
    token: signToken(user),
    user: sanitizeUser(user),
  };
}

export async function loginUser(input: LoginInput, meta: RequestMeta) {
  const { employeeId, identifier, password } = input;
  const normalizedEmployeeId = (employeeId || identifier || "").trim();

  if (!normalizedEmployeeId || !password) {
    throw new HttpError(400, "กรุณากรอกรหัสพนักงานและรหัสผ่าน");
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: normalizedEmployeeId },
        { employeeId: normalizedEmployeeId },
      ],
    },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  if (!user || !user.isActive) {
    throw new HttpError(401, "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง");
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    await recordAuditLog({
      userId: user.userId,
      action: "LOGIN",
      category: "AUTH",
      subType: "LOGIN_FAILED",
      entityType: "USER",
      entityId: user.userId,
      actorName: user.fullName,
      actorRole: user.role,
      description: `เข้าสู่ระบบไม่สำเร็จ (รหัสผ่านไม่ถูกต้อง): ${user.employeeId}`,
    });
    throw new HttpError(401, "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง");
  }

  const updatedUser = await prisma.user.update({
    where: { userId: user.userId },
    data: { lastLoginAt: new Date() },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: updatedUser.userId,
      action: "LOGIN",
      category: "AUTH",
      subType: "PASSWORD_LOGIN",
      entityType: "USER",
      entityId: updatedUser.userId,
      actorNameSnapshot: updatedUser.fullName,
      actorRole: updatedUser.role,
      description: `User logged in: ${updatedUser.employeeId}`,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });

  return {
    token: signToken(updatedUser),
    user: sanitizeUser(updatedUser),
  };
}

export async function logoutUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { userId },
    select: {
      userId: true,
      fullName: true,
      role: true,
      employeeId: true,
    },
  });
  if (!user) return;

  await recordAuditLog({
    userId: user.userId,
    action: "LOGIN",
    category: "AUTH",
    subType: "LOGOUT",
    entityType: "USER",
    entityId: user.userId,
    actorName: user.fullName,
    actorRole: user.role,
    description: `ออกจากระบบ (${user.employeeId})`,
  });
}

export async function getPasswordHint(employeeIdRaw: string) {
  const employeeId = employeeIdRaw.trim();
  if (!employeeId) {
    throw new HttpError(400, "employeeId is required");
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username: employeeId }, { employeeId }],
    },
    select: { passwordHint: true, isActive: true },
  });

  return {
    passwordHint: user && user.isActive ? user.passwordHint : null,
  };
}

export interface UpdateProfileInput {
  fullName?: string;
  email?: string;
  phone?: string | null;
  position?: string | null;
  specialty?: string | null;
  departmentId?: number | string;
}

export interface ChangePasswordInput {
  currentPassword?: string;
  newPassword?: string;
  passwordHint?: string;
}

export async function updateUserProfile(userId: string, input: UpdateProfileInput) {
  const fullName = String(input.fullName || "").trim();
  if (!fullName) {
    throw new HttpError(400, "กรุณาระบุชื่อ-นามสกุล");
  }

  let normalizedEmail: string | undefined;
  if (input.email !== undefined) {
    normalizedEmail = String(input.email).trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new HttpError(400, "กรุณาระบุอีเมลให้ถูกต้อง");
    }
    const existingEmailUser = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: { userId },
      },
      select: { userId: true },
    });
    if (existingEmailUser) {
      throw new HttpError(409, "อีเมลนี้ถูกใช้งานโดยบัญชีอื่นแล้ว");
    }
  }

  let parsedDepartmentId: number | undefined;
  if (input.departmentId !== undefined && input.departmentId !== "") {
    parsedDepartmentId = Number(input.departmentId);
    if (!Number.isInteger(parsedDepartmentId) || parsedDepartmentId <= 0) {
      throw new HttpError(400, "รหัสหน่วยงานไม่ถูกต้อง");
    }
    const dept = await prisma.department.findFirst({
      where: { departmentId: parsedDepartmentId, isActive: true },
      select: { departmentId: true },
    });
    if (!dept) {
      throw new HttpError(404, "ไม่พบข้อมูลหน่วยงานที่เลือกหรือหน่วยงานถูกปิดใช้งาน");
    }
  }

  const updatedUser = await prisma.user.update({
    where: { userId },
    data: {
      fullName,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(input.phone !== undefined
        ? { phone: input.phone ? String(input.phone).trim() : null }
        : {}),
      ...(input.position !== undefined
        ? { position: input.position ? String(input.position).trim() : null }
        : {}),
      ...(input.specialty !== undefined
        ? { specialty: input.specialty ? String(input.specialty).trim() : null }
        : {}),
      ...(parsedDepartmentId ? { departmentId: parsedDepartmentId } : {}),
    },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  await recordAuditLog({
    userId: updatedUser.userId,
    action: "UPDATE",
    category: "AUTH",
    subType: "UPDATE_PROFILE",
    entityType: "USER",
    entityId: updatedUser.userId,
    actorName: updatedUser.fullName,
    actorRole: updatedUser.role,
    description: "แก้ไขข้อมูลโปรไฟล์ส่วนตัว",
  });

  return sanitizeUser(updatedUser);
}

export async function changeUserPassword(userId: string, input: ChangePasswordInput) {
  const currentPassword = String(input.currentPassword || "");
  const newPassword = String(input.newPassword || "");
  const passwordHint =
    input.passwordHint !== undefined
      ? String(input.passwordHint).trim() || null
      : undefined;

  if (!currentPassword || !newPassword) {
    throw new HttpError(400, "กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่");
  }

  if (newPassword.length < 6) {
    throw new HttpError(400, "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
  }

  const userRecord = await prisma.user.findUnique({
    where: { userId },
    select: {
      passwordHash: true,
      fullName: true,
      role: true,
    },
  });

  if (!userRecord) {
    throw new HttpError(404, "ไม่พบข้อมูลผู้ใช้");
  }

  const isValid = await bcrypt.compare(currentPassword, userRecord.passwordHash);
  if (!isValid) {
    throw new HttpError(400, "รหัสผ่านเดิมไม่ถูกต้อง");
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { userId },
    data: {
      passwordHash: newHash,
      ...(passwordHint !== undefined ? { passwordHint } : {}),
    },
  });

  await recordAuditLog({
    userId,
    action: "UPDATE",
    category: "AUTH",
    subType: "CHANGE_PASSWORD",
    entityType: "USER",
    entityId: userId,
    actorName: userRecord.fullName,
    actorRole: userRecord.role,
    description: "เปลี่ยนรหัสผ่านบัญชีผู้ใช้",
  });
}

const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;

export async function updateUserUsername(userId: string, usernameRaw?: string) {
  const username = (usernameRaw ?? "").trim();

  if (!username) {
    throw new HttpError(400, "กรุณาระบุ Username");
  }

  if (username.length < 3 || username.length > 50) {
    throw new HttpError(400, "Username ต้องมีความยาว 3–50 ตัวอักษร");
  }

  if (!USERNAME_REGEX.test(username)) {
    throw new HttpError(
      400,
      "Username ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข และ . _ -"
    );
  }

  const existing = await prisma.user.findUnique({
    where: { username },
    select: { userId: true },
  });

  if (existing && existing.userId !== userId) {
    throw new HttpError(409, "Username นี้ถูกใช้งานแล้ว");
  }

  const currentUser = await prisma.user.findUnique({
    where: { userId },
    select: { username: true },
  });

  const updated = await prisma.user.update({
    where: { userId },
    data: { username },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  await recordAuditLog({
    userId: updated.userId,
    action: "UPDATE",
    category: "AUTH",
    subType: "CHANGE_USERNAME",
    entityType: "USER",
    entityId: updated.userId,
    actorName: updated.fullName,
    actorRole: updated.role,
    description: `เปลี่ยน Username: ${currentUser?.username || "-"} → ${username}`,
  });

  return sanitizeUser(updated);
}
