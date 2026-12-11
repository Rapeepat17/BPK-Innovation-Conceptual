import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import prisma from "./config/prisma.js";
import masterRoutes from "./modules/master/master.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import adminUserRoutes from "./modules/admin-users/adminUsers.routes.js";
import adminDepartmentRoutes from "./modules/admin-departments/adminDepartments.routes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test API & Database connection
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      message: "BPK Innovation Conceptual API is running",
      database: "connected",
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "BPK Innovation Conceptual API is running, but database connection failed",
      database: "disconnected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

// Auth & Master Data APIs
app.use("/api/auth", authRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/departments", adminDepartmentRoutes);
app.use("/api", masterRoutes);

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

interface HttpError extends Error {
  status?: number;
}

// Error Handler
app.use((err: HttpError, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

export default app;
