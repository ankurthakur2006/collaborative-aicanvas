import http from "http";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { prisma } from "./lib/prisma";
import authRoutes from "./routes/auth.routes";
import workspaceRoutes from "./routes/workspace.routes";
import canvasRoutes from "./routes/canvas.routes";
import { initSocketServer } from "./socket";
import { corsOptions } from "./utils/cors";
import { apiRateLimiter } from "./middleware/rateLimit.middleware";
import {
  notFoundHandler,
  globalErrorHandler,
} from "./middleware/error.middleware";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", apiRateLimiter);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Collaborative Canvas Backend is working!",
    status: "success",
  });
});

app.get("/db-test", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "success",
      message: "Database connected successfully!",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/canvases", canvasRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

const httpServer = http.createServer(app);
const io = initSocketServer(httpServer);

export { app, httpServer, io };

const PORT = Number(process.env.PORT) || 5001;

if (process.env.NODE_ENV !== "test") {
  httpServer.listen(PORT, "127.0.0.1", () => {
    console.log(`Backend running at http://127.0.0.1:${PORT}`);
  });
}
