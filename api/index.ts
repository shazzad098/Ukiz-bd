import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp, validateRuntimeEnv } from "../server/_core/app";

let app: ReturnType<typeof createApp> | null = null;

try {
  validateRuntimeEnv();
  app = createApp();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[Vercel] Server configuration error:", message);
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!app) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({
        error: "Server configuration incomplete. Check Vercel environment variables and function logs.",
      })
    );
    return;
  }
  return app(req, res);
}
