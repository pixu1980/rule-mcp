/** Labeled pairs for the six rule-backend-express guardrails. */

const SKILL = "rule-backend-express";
const APP = "src/app.ts";
const SERVER = "src/server.ts";
const HANDLER = "src/handlers/file.ts";
const BODY = "skills/rule-backend-express/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_EXPRESS_CORPUS = [
  {
    rule: "express-async-errors-forwarded",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "an async route handler has no wrapper on Express 4",
    code: 'app.get("/users", async (req, res) => {\n  const users = await db.findUsers();\n  res.json(users);\n});\n',
  },
  {
    rule: "express-async-errors-forwarded",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the async handler is wrapped by asyncHandler",
    code: 'app.get("/users", asyncHandler(async (req, res) => {\n  const users = await db.findUsers();\n  res.json(users);\n}));\n',
  },
  {
    rule: "express-error-middleware-last",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "a three-argument error handler is registered before routes",
    code: 'app.use((err, req, res) => { res.status(500).json({ error: err.message }); });\napp.get("/users", handler);\n',
  },
  {
    rule: "express-error-middleware-last",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the four-argument error handler is registered last",
    code: 'app.get("/users", handler);\napp.use((err, req, res, next) => { res.status(500).json({ error: err.message }); });\n',
  },
  {
    rule: "express-graceful-shutdown",
    skill: SKILL,
    label: "bad",
    fileName: SERVER,
    why: "the server has no SIGTERM handler that closes before exiting",
    code: 'const server = app.listen(3000);\nprocess.on("SIGTERM", () => process.exit(0));\n',
  },
  {
    rule: "express-graceful-shutdown",
    skill: SKILL,
    label: "good",
    fileName: SERVER,
    why: "SIGTERM closes the server before process.exit",
    code: 'const server = app.listen(3000);\nprocess.on("SIGTERM", () => {\n  server.close(() => process.exit(0));\n});\n',
  },
  {
    rule: "express-no-sync-fs-in-handler",
    skill: SKILL,
    label: "bad",
    fileName: HANDLER,
    why: "the request handler reads a file synchronously",
    code: 'app.get("/report", (req, res) => {\n  const data = readFileSync("./report.json", "utf8");\n  res.type("json").send(data);\n});\n',
  },
  {
    rule: "express-no-sync-fs-in-handler",
    skill: SKILL,
    label: "good",
    fileName: HANDLER,
    why: "the request handler uses the async fs promise API",
    code: 'app.get("/report", asyncHandler(async (req, res) => {\n  const data = await readFile("./report.json", "utf8");\n  res.type("json").send(data);\n}));\n',
  },
  {
    rule: "express-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the request validation section delegates validation without an owner",
    code: "## Express Request Validation\n\n- Validate req.body with zod schemas\n",
  },
  {
    rule: "express-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names the validation and hardening owners",
    code: "## Express Request Validation\n\nSchemas stay with rule-data-validation; boundary hardening is owned by rule-backend-security.\n",
  },
  {
    rule: "express-error-handler",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "the app registers routes with no four-argument error handler",
    code: 'const app = express();\napp.get("/users", handler);\n',
  },
  {
    rule: "express-error-handler",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the app registers a four-argument error handler after routes",
    code: 'const app = express();\napp.get("/users", handler);\napp.use((err, req, res, next) => { res.status(500).json({ error: "internal" }); });\n',
  },
];
