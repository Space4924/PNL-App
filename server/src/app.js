import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import fillsRoutes from "./routes/fillsRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import tradesRoutes from "./routes/tradesRoutes.js";
import pricesRoutes from "./routes/pricesRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  // Behind a real load balancer / reverse proxy (Nginx, Render, etc.)
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  // General API rate limit — generous for normal use, enough to blunt abuse.
  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      limit: 120,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/api/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

  app.use("/api/auth", authRoutes);
  app.use("/api/fills", fillsRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/trades", tradesRoutes);
  app.use("/api/prices", pricesRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
