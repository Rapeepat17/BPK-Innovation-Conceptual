import express from "express";
import cors from "cors";
import prisma from "./config/prisma.js";
import masterRoutes from "./routes/masterRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test API & Database connection
app.get("/api/health", async (req, res) => {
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
            error: error.message,
        });
    }
});

// Auth & Master Data APIs
app.use("/api/auth", authRoutes);
app.use("/api", masterRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({
        success: false,
        message: err.message || "Internal server error",
    });
});

export default app;