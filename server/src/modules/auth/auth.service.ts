import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import type { User } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";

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
      OR: [{ email: normalizedEmail }, { employeeId: normalizedEmployeeId }],
    },
    select: { email: true, employeeId: true },
  });

  if (existing) {
    const conflictLabel = existing.email === normalizedEmail ? "อีเมลนี้" : "รหัสพนักงานนี้";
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

  const user = await prisma.user.findUnique({
    where: { employeeId: normalizedEmployeeId },
    include: {
      department: { select: USER_DEPARTMENT_SELECT },
    },
  });

  if (!user || !user.isActive) {
    throw new HttpError(401, "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง");
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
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

export async function getPasswordHint(employeeIdRaw: string) {
  const employeeId = employeeIdRaw.trim();
  if (!employeeId) {
    throw new HttpError(400, "employeeId is required");
  }

  const user = await prisma.user.findUnique({
    where: { employeeId },
    select: { passwordHint: true, isActive: true },
  });

  return {
    passwordHint: user && user.isActive ? user.passwordHint : null,
  };
}
