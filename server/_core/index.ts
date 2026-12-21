import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { registerMediaUploadRoute } from "../routes/mediaUpload";
import { ensureDemoSeeded } from "../seed";

const ALLOWED_CORS_ORIGINS = new Set([
  "https://dreamscards.com",
  "https://www.dreamscards.com",
  "https://mikehinsvark.github.io",
  "https://dreamsaicards.manus.space",
]);

function isAllowedCorsOrigin(origin: string): boolean {
  const clean = origin.trim().replace(/\/+$/, "").toLowerCase();
  if (ALLOWED_CORS_ORIGINS.has(clean)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(clean)) return true;
  return false;
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Enable CORS so the GitHub Pages frontend at https://dreamscards.com can
  // communicate seamlessly with the live tRPC API and binary media upload route.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (typeof origin === "string" && isAllowedCorsOrigin(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      );
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-File-Name, X-Requested-With, trpc-accept, trpc-batch-mode",
      );
      res.setHeader("Access-Control-Max-Age", "86400");
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  // Register binary photo/video upload route before JSON body parser
  registerMediaUploadRoute(app);

  // Configure body parser with larger size limit for standard JSON/form requests
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res
      .set("Cache-Control", "no-store")
      .type("application/javascript")
      .send(publicPlatformScript());
  });

  registerOAuthRoutes(app);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT");

  server.on("error", (error) => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
    // Seed featured demo rep AA0233 and sample cards asynchronously after listening
    void ensureDemoSeeded();
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
