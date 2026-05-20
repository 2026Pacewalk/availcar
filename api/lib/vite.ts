import fs from "node:fs";
import path from "node:path";

function findDistPath(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "dist/v2"),
    "/code/dist/v2",
    path.resolve(process.cwd(), "dist/frontend"),
    "/code/dist/frontend",
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.existsSync(path.join(candidate, "index.html"))) {
      return candidate;
    }
  }
  return null;
}

export function setupStaticFileServing(app: any) {
  const distPath = findDistPath();
  if (!distPath) {
    console.warn("No dist directory found for static file serving");
    return;
  }
  console.log(`[static] Serving from: ${distPath}`);

  const serveFile = (c: any, filePath: string, contentType: string) => {
    try {
      const content = fs.readFileSync(filePath);
      return new Response(content, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      return null;
    }
  };

  app.use("/*", async (c: any, next: any) => {
    const url = new URL(c.req.url);
    const pathname = url.pathname;

    if (pathname.startsWith("/api/")) return await next();

    const filePath = path.join(distPath!, pathname);
    const ext = path.extname(pathname);

    if (ext && fs.existsSync(filePath)) {
      const mimeTypes: Record<string, string> = {
        ".js": "application/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".json": "application/json",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".svg": "image/svg+xml",
        ".ico": "image/x-icon",
        ".woff2": "font/woff2",
        ".woff": "font/woff",
        ".ttf": "font/ttf",
      };
      const ct = mimeTypes[ext] || "application/octet-stream";
      const resp = serveFile(c, filePath, ct);
      if (resp) return resp;
    }

    return await next();
  });

  app.notFound(async (c: any) => {
    const accept = c.req.header("Accept") || "";
    if (accept.includes("text/html")) {
      try {
        let html = fs.readFileSync(path.join(distPath!, "index.html"), "utf-8");
        html = html.replace(
          /<meta name="deploy-version" content="[^"]*" \/>/,
          `<meta name="deploy-version" content="live-${Date.now()}" />`
        );
        return c.html(html);
      } catch {
        return c.text("index.html not found", 500);
      }
    }
    return c.text("Not Found", 404);
  });
}
