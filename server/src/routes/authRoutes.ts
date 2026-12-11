import express, { type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { authenticate } from "../middleware/authMiddleware.js";
import type { User } from "../generated/prisma/index.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "bpk-innovation-dev-secret-key-2026";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

const USER_DEPARTMENT_SELECT = {
  departmentId: true,
  departmentCode: true,
  departmentName: true,
} as const;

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

interface RegisterBody {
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

interface LoginBody {
  employeeId?: string;
  identifier?: string;
  password?: string;
}

router.post(
  "/register",
  async (
    req: Request<unknown, unknown, RegisterBody>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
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
      } = req.body;

      if (
        !employeeId ||
        !fullName ||
        !email ||
        !password ||
        !departmentId ||
        !phone ||
        !position
      ) {
        res.status(400).json({
          success: false,
          message: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน",
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedEmployeeId = employeeId.trim();

      if (normalizedEmployeeId.length > 10) {
        res.status(400).json({
          success: false,
          message: "รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร",
        });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          success: false,
          message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
        });
        return;
      }

      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ email: normalizedEmail }, { employeeId: normalizedEmployeeId }],
        },
        select: { email: true, employeeId: true },
      });

      if (existing) {
        const conflictLabel =
          existing.email === normalizedEmail ? "อีเมลนี้" : "รหัสพนักงานนี้";
        res.status(409).json({
          success: false,
          message: `${conflictLabel}ถูกใช้งานแล้ว`,
        });
        return;
      }

      const department = await prisma.department.findUnique({
        where: { departmentId: Number(departmentId) },
      });
      if (!department || !department.isActive) {
        res.status(400).json({
          success: false,
          message: "ไม่พบหน่วยงานที่เลือก หรือหน่วยงานนี้ถูกปิดใช้งาน",
        });
        return;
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
          ipAddress: req.ip || null,
          userAgent: req.get("user-agent") || null,
        },
      });

      const token = signToken(user);
      res.status(201).json({
        success: true,
        data: {
          token,
          user: sanitizeUser(user),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/login",
  async (
    req: Request<unknown, unknown, LoginBody>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { employeeId, identifier, password } = req.body;
      const normalizedEmployeeId = (employeeId || identifier || "").trim();

      if (!normalizedEmployeeId || !password) {
        res.status(400).json({
          success: false,
          message: "กรุณากรอกรหัสพนักงานและรหัสผ่าน",
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { employeeId: normalizedEmployeeId },
        include: {
          department: { select: USER_DEPARTMENT_SELECT },
        },
      });

      if (!user || !user.isActive) {
        res.status(401).json({
          success: false,
          message: "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
        });
        return;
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
          ipAddress: req.ip || null,
          userAgent: req.get("user-agent") || null,
        },
      });

      const token = signToken(updatedUser);
      res.json({
        success: true,
        data: {
          token,
          user: sanitizeUser(updatedUser),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/password-hint",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const employeeId = String(req.query.employeeId || "").trim();
      if (!employeeId) {
        res.status(400).json({
          success: false,
          message: "employeeId is required",
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { employeeId },
        select: { passwordHint: true, isActive: true },
      });

      res.json({
        success: true,
        data: {
          passwordHint: user && user.isActive ? user.passwordHint : null,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/me", authenticate, (req: Request, res: Response) => {
  res.json({
    success: true,
    data: req.user,
  });
});

interface UpdateProfileBody {
  fullName?: string;
  email?: string;
  phone?: string | null;
  position?: string | null;
  specialty?: string | null;
  departmentId?: number | string;
}

router.patch(
  "/profile",
  authenticate,
  async (
    req: Request<unknown, unknown, UpdateProfileBody>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const fullName = String(req.body.fullName || "").trim();
      if (!fullName) {
        res.status(400).json({
          success: false,
          message: "กรุณาระบุชื่อ-นามสกุล",
        });
        return;
      }

      let normalizedEmail: string | undefined;
      if (req.body.email !== undefined) {
        normalizedEmail = String(req.body.email).trim().toLowerCase();
        if (!normalizedEmail || !normalizedEmail.includes("@")) {
          res.status(400).json({
            success: false,
            message: "กรุณาระบุอีเมลให้ถูกต้อง",
          });
          return;
        }
        const existingEmailUser = await prisma.user.findFirst({
          where: {
            email: normalizedEmail,
            NOT: { userId },
          },
          select: { userId: true },
        });
        if (existingEmailUser) {
          res.status(409).json({
            success: false,
            message: "อีเมลนี้ถูกใช้งานโดยบัญชีอื่นแล้ว",
          });
          return;
        }
      }

      const phone = req.body.phone ? String(req.body.phone).trim() : null;
      const position = req.body.position ? String(req.body.position).trim() : null;
      const specialty = req.body.specialty ? String(req.body.specialty).trim() : null;

      let parsedDepartmentId: number | undefined;
      if (req.body.departmentId !== undefined && req.body.departmentId !== "") {
        parsedDepartmentId = Number(req.body.departmentId);
        if (!Number.isInteger(parsedDepartmentId) || parsedDepartmentId <= 0) {
          res.status(400).json({
            success: false,
            message: "รหัสหน่วยงานไม่ถูกต้อง",
          });
          return;
        }
        const dept = await prisma.department.findUnique({
          where: { departmentId: parsedDepartmentId },
          select: { departmentId: true },
        });
        if (!dept) {
          res.status(404).json({
            success: false,
            message: "ไม่พบข้อมูลหน่วยงานที่เลือก",
          });
          return;
        }
      }

      const updatedUser = await prisma.user.update({
        where: { userId },
        data: {
          fullName,
          ...(normalizedEmail ? { email: normalizedEmail } : {}),
          phone,
          position,
          specialty,
          ...(parsedDepartmentId ? { departmentId: parsedDepartmentId } : {}),
        },
        include: {
          department: { select: USER_DEPARTMENT_SELECT },
        },
      });

      res.json({
        success: true,
        message: "อัปเดตข้อมูลโปรไฟล์สำเร็จ",
        data: sanitizeUser(updatedUser),
      });
    } catch (error) {
      next(error);
    }
  }
);

interface ChangePasswordBody {
  currentPassword?: string;
  newPassword?: string;
  passwordHint?: string;
}

router.patch(
  "/password",
  authenticate,
  async (
    req: Request<unknown, unknown, ChangePasswordBody>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const currentPassword = String(req.body.currentPassword || "");
      const newPassword = String(req.body.newPassword || "");
      const passwordHint =
        req.body.passwordHint !== undefined
          ? String(req.body.passwordHint).trim() || null
          : undefined;

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          success: false,
          message: "กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่",
        });
        return;
      }

      if (newPassword.length < 6) {
        res.status(400).json({
          success: false,
          message: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร",
        });
        return;
      }

      const userRecord = await prisma.user.findUnique({
        where: { userId },
        select: { passwordHash: true },
      });

      if (!userRecord) {
        res.status(404).json({ success: false, message: "ไม่พบข้อมูลผู้ใช้" });
        return;
      }

      const isValid = await bcrypt.compare(currentPassword, userRecord.passwordHash);
      if (!isValid) {
        res.status(400).json({
          success: false,
          message: "รหัสผ่านเดิมไม่ถูกต้อง",
        });
        return;
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { userId },
        data: {
          passwordHash: newHash,
          ...(passwordHint !== undefined ? { passwordHint } : {}),
        },
      });

      res.json({
        success: true,
        message: "เปลี่ยนรหัสผ่านสำเร็จ",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
