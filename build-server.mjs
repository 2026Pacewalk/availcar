import { build } from "esbuild";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const dbPath = resolve(__dirname, "./db");
const contractsPath = resolve(__dirname, "./contracts");

await build({
  entryPoints: ["./api/boot.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: "./dist/boot.js",
  banner: {
    js: `import { createRequire } from 'module';const require = createRequire(import.meta.url);`,
  },
  alias: {
    "@db": dbPath,
    "@db/queries/connection": resolve(__dirname, "./api/queries/connection.ts"),
    "@contracts": contractsPath,
  },
  resolveExtensions: [".ts", ".js", ".mjs", ".cjs"],
  external: [
    "drizzle-orm",
    "drizzle-orm/*",
    "mysql2",
    "bcryptjs",
    "jsonwebtoken",
    "jose",
    "@hono/node-server",
    "@trpc/server",
    "hono",
    "hono/*",
    "superjson",
    "dotenv",
    "zod",
  ],
  tsconfig: "./tsconfig.server.json",
});

console.log("Server build complete: dist/boot.js");
