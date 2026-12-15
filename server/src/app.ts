import express, { type Request, type Response, type NextFunction } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import prisma from "./config/prisma.js";
import masterRoutes from "./modules/master/master.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import adminUserRoutes from "./modules/admin-users/adminUsers.routes.js";
import adminDepartmentRoutes from "./modules/admin-departments/adminDepartments.routes.js";
import adminProjectTypeRoutes from "./modules/admin-project-types/adminProjectTypes.routes.js";
import adminHeroBannerRoutes from "./modules/admin-hero-banners/adminHeroBanners.routes.js";
import adminCriteriaRoutes from "./modules/admin-criteria/adminCriteria.routes.js";
import adminProjectRoutes from "./modules/admin-projects/adminProjects.routes.js";
import adminDashboardRoutes from "./modules/admin-dashboard/adminDashboard.routes.js";
import userProjectRoutes from "./modules/user-projects/userProjects.routes.js";
import workingTeamRoutes from "./modules/working-team/workingTeam.routes.js";
import publicDashboardRoutes from "./modules/public-dashboard/publicDashboard.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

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
app.use("/api/admin/project-types", adminProjectTypeRoutes);
app.use("/api/admin/hero-banners", adminHeroBannerRoutes);
app.use("/api/admin/criteria", adminCriteriaRoutes);
app.use("/api/admin/projects", adminProjectRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/user/projects", userProjectRoutes);
app.use("/api/working-team", workingTeamRoutes);
app.use("/api/public", publicDashboardRoutes);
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
