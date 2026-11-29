import "dotenv/config";
import { createServer } from "node:http";
import net from "node:net";
import { createApp, validateRuntimeEnv } from "./app";
import { checkDatabase } from "../db";
import { ENV } from "./env";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  validateRuntimeEnv();

  const database = await checkDatabase();
  if (ENV.isProduction && !database.ok) {
    throw new Error(`[Database] Production startup blocked: ${database.error ?? "database is unavailable"}`);
  }
  if (database.ok) console.log("[Database] Connected — serving live Supabase data.");
  else console.warn(`[Database] ${database.error} Serving in-memory seed data in development.`);

  const app = createApp();
  const server = createServer(app);
  // Resolve the port before wiring Vite: the HMR client must be told the real
  // port, otherwise it dials Vite's default 5173 and the browser cannot
  // reconnect after a dev-server restart.
  const preferredPort = Number.parseInt(process.env.PORT || "3000", 10);
  if (!Number.isInteger(preferredPort) || preferredPort < 1024 || preferredPort > 65535) {
    throw new Error("[Server] PORT must be an integer between 1024 and 65535.");
  }
  const port = ENV.isProduction ? preferredPort : await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server, port);
  } else {
    serveStatic(app);
  }

  if (!process.env.VERCEL) {
  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
}

startServer().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
