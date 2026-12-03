import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "bpk-innovation-dev-secret-key-2026";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function signToken(user) {
  return jwt.sign(
    { userId: user.userId, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function sanitizeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

router.post("/register", async (req, res, next) => {
  try {
    const { fullName, email, password, departmentId, phone, position } = req.body;

    if (!fullName || !email || !password || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "fullName, email, password, and departmentId are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const department = await prisma.department.findUnique({
      where: { departmentId: Number(departmentId) },
    });
    if (!department || !department.isActive) {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive departmentId",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        departmentId: department.departmentId,
        phone: phone ? phone.trim() : null,
        position: position ? position.trim() : null,
        role: "INNOVATOR",
      },
      include: {
        department: {
          select: {
            departmentId: true,
            departmentCode: true,
            departmentName: true,
          },
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.userId,
        action: "CREATE",
        entityType: "USER",
        entityId: user.userId,
        description: `User registered: ${user.email}`,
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
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        department: {
          select: {
            departmentId: true,
            departmentCode: true,
            departmentName: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: user.userId,
        action: "LOGIN",
        entityType: "USER",
        entityId: user.userId,
        description: `User logged in: ${user.email}`,
        ipAddress: req.ip || null,
        userAgent: req.get("user-agent") || null,
      },
    });

    const token = signToken(user);
    res.json({
      success: true,
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", authenticate, (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

export default router;
