import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import "express-async-errors";
import sequelize from "./config/database";

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "Pikpart API",
    timestamp: new Date().toISOString(),
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[Error]", err.message);
    (res as any).status(500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  },
);

// ─── Bootstrap ────────────────────────────────────────────────────────────────
const bootstrap = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connection established.");
    // Sync models in development only
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: false });
    }
  } catch (err) {
    console.warn(
      "⚠️  Database connection failed — check .env credentials:",
      (err as Error).message,
    );
  }

  app.listen(PORT, () => {
    console.log(` API running on http://localhost:${PORT}`);
  });
};

bootstrap();
