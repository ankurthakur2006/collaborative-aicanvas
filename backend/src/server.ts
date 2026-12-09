import express from "express";
import { prisma } from "./lib/prisma";

const app = express();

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

const PORT = 5001;

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Backend running at http://127.0.0.1:${PORT}`);
});
