import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ data: { status: "ok", db: "connected" } });
  } catch (err) {
    next(err);
  }
});

app.use(notFound);
app.use(errorHandler);

export default app;
