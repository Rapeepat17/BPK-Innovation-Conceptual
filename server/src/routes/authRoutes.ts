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
          message:
            "employeeId, fullName, email, password, departmentId, phone, and position are required",
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedEmployeeId = employeeId.trim();

      if (normalizedEmployeeId.length > 10) {
        res.status(400).json({
          success: false,
          message: "employeeId must be at most 10 characters",
        });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          success: false,
          message: "password must be at least 6 characters",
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
        const conflictField =
          existing.email === normalizedEmail ? "Email" : "Employee ID";
        res.status(409).json({
          success: false,
          message: `${conflictField} is already registered`,
        });
        return;
      }

      const department = await prisma.department.findUnique({
        where: { departmentId: Number(departmentId) },
      });
      if (!department || !department.isActive) {
        res.status(400).json({
          success: false,
          message: "Invalid or inactive departmentId",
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
          message: "employeeId and password are required",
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
          message: "Invalid employeeId or password",
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: "Invalid employeeId or password",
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

export default router;
