/** Labeled pairs for the five rule-backend-hono guardrails. */

const SKILL = "rule-backend-hono";
const APP = "src/index.ts";
const AUTH = "src/routes/users.ts";
const FILE = "src/routes/file.ts";
const BODY = "skills/rule-backend-hono/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_HONO_CORPUS = [
  {
    rule: "hono-bindings-typed",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "c.env.DB is read as any instead of a typed binding",
    code: 'const app = new Hono();\napp.get("/api/me", (c) => {\n  const db = c.env.DB as any;\n  return c.json(db);\n});\n',
  },
  {
    rule: "hono-bindings-typed",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the binding is typed and the app carries the Env generic",
    code: 'type Env = { Bindings: { DB: D1Database } };\nconst app = new Hono<{ Bindings: Env }>();\napp.get("/api/me", (c) => {\n  const db = c.env.DB;\n  return c.json(db);\n});\n',
  },
  {
    rule: "hono-middleware-order",
    skill: SKILL,
    label: "bad",
    fileName: AUTH,
    why: "auth middleware is registered after the route that needs it",
    code: 'app.get("/api/users", (c) => c.json({ user: c.get("user") }));\napp.use("/api/*", authMiddleware);\n',
  },
  {
    rule: "hono-middleware-order",
    skill: SKILL,
    label: "good",
    fileName: AUTH,
    why: "auth and validation middleware run before the route",
    code: 'app.use("/api/*", authMiddleware);\napp.use("/api/*", zodValidator(QuerySchema));\napp.get("/api/users", (c) => c.json({ user: c.get("user") }));\n',
  },
  {
    rule: "hono-runtime-portability",
    skill: SKILL,
    label: "bad",
    fileName: FILE,
    why: "the handler imports node:fs and calls process.cwd, which fails on edge runtimes",
    code: 'import fs from "node:fs";\napp.get("/api/file", (c) => c.json(fs.readFileSync(process.cwd() + "/data.json", "utf8")));\n',
  },
  {
    rule: "hono-runtime-portability",
    skill: SKILL,
    label: "good",
    fileName: FILE,
    why: "the handler uses portable Web APIs",
    code: 'app.get("/api/file", async (c) => {\n  const res = await fetch("https://cdn.example/data.json");\n  return c.json(await res.json());\n});\n',
  },
  {
    rule: "hono-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the validation section delegates without an owner",
    code: "## Hono Request Validation\n\n- Validate with zod and @hono/zod-openapi\n",
  },
  {
    rule: "hono-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names the validation and security owners",
    code: "## Hono Request Validation\n\nSchemas are owned by rule-data-validation; transport hardening and headers stay with rule-backend-security; rate limiting is named at the edge owner.\n",
  },
  {
    rule: "hono-secure-headers",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "the Hono app registers no secure headers middleware",
    code: 'const app = new Hono();\napp.use(cors({ origin: ALLOWED_ORIGINS }));\napp.get("/api/users", handler);\n',
  },
  {
    rule: "hono-secure-headers",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the Hono app registers secureHeaders middleware",
    code: 'import { secureHeaders } from "hono/secure-headers";\nconst app = new Hono();\napp.use(secureHeaders());\napp.get("/api/users", handler);\n',
  },
];
