import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

export async function setupVite(app: Express, server: Server, port: number) {
  const serverOptions = {
    middlewareMode: true,
    // `server` reuses the Express HTTP server for the HMR websocket, and
    // `clientPort` tells the browser which port to dial. Without it the client
    // falls back to Vite's default 5173, so after a dev-server restart the open
    // page can never reconnect and ends up mixing stale and fresh chunks
    // (which shows up as "Invalid hook call" from a duplicated React).
    hmr: { server, clientPort: port },
    allowedHosts: true as const,
    port,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  // `npm run build` emits the server bundle to `dist/index.js` and the client to
  // `dist/public`, so `dist/public` sits next to the running file. When the
  // entry is executed unbundled (`tsx server/_core/index.ts`), the same folder
  // lives two levels up. Resolve both instead of guessing from NODE_ENV.
  const candidates = [
    path.resolve(import.meta.dirname, "public"),
    path.resolve(import.meta.dirname, "../..", "dist", "public"),
  ];
  const distPath =
    candidates.find(candidate => fs.existsSync(path.join(candidate, "index.html"))) ??
    candidates[0];

  if (!fs.existsSync(path.join(distPath, "index.html"))) {
    console.error(
      `Could not find the build directory: ${distPath} (tried ${candidates.join(", ")}). Run \`npm run build\` first.`
    );
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
