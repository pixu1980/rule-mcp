/** Labeled pairs for the nine rule-backend-node guardrails. */

const SKILL = "rule-backend-node";
const BOOT = "src/index.ts";
const ROUTE = "src/routes/report.ts";
const JOBS = "src/jobs/fanout.ts";
const WORKER = "src/worker.ts";
const BODY = "skills/rule-backend-node/SKILL.md";
const TOOL_ASSET = "skills/rule-backend-node/assets/templates/scripts/create-tool.ts";
const AGENT_ASSET = "skills/rule-backend-node/assets/templates/scripts/create-agent.ts";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_NODE_CORPUS = [
  {
    rule: "node-scaffold-matches-framework-rules",
    skill: SKILL,
    label: "bad",
    fileName: BOOT,
    why: "generated Express bootstrap has an unwrapped async handler, no error handler and no shutdown",
    code: 'import express from "express";\nconst app = express();\napp.get("/users", async (req, res) => res.json(await listUsers()));\napp.listen(3000);\n',
  },
  {
    rule: "node-scaffold-matches-framework-rules",
    skill: SKILL,
    label: "good",
    fileName: BOOT,
    why: "generated Express bootstrap follows rule-backend-express",
    code: 'import express from "express";\nconst app = express();\napp.get("/users", asyncHandler(async (req, res) => res.json(await listUsers())));\napp.use((err, req, res, next) => res.status(500).json({ error: "internal" }));\nconst server = app.listen(3000);\nprocess.on("SIGTERM", () => { server.close(() => process.exit(0)); });\n',
  },
  {
    rule: "node-assets-served",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY, TOOL_ASSET, AGENT_ASSET],
    why: "template scripts are not declared by path and not served",
    code: "## Scripts\n\n- create-tool.ts\n- create-agent.ts\n",
  },
  {
    rule: "node-assets-served",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, TOOL_ASSET, AGENT_ASSET],
    why: "both template scripts are declared by relative path",
    code: "## Scripts\n\n- [assets/templates/scripts/create-tool.ts](assets/templates/scripts/create-tool.ts)\n- [assets/templates/scripts/create-agent.ts](assets/templates/scripts/create-agent.ts)\n",
  },
  {
    rule: "node-assets-run",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY, TOOL_ASSET, AGENT_ASSET],
    why: "template scripts have no test or dry run",
    code: "## Scripts\n\n- assets/templates/scripts/create-tool.ts\n- assets/templates/scripts/create-agent.ts\n",
  },
  {
    rule: "node-assets-run",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [
      BODY,
      TOOL_ASSET,
      AGENT_ASSET,
      "skills/rule-backend-node/guardrails/__tests__/_create-tool.test.mjs",
      "skills/rule-backend-node/guardrails/__tests__/_create-agent.test.mjs",
    ],
    why: "each template script has a test file exercising it",
    code: "## Scripts\n\n- assets/templates/scripts/create-tool.ts\n- assets/templates/scripts/create-agent.ts\n",
  },
  {
    rule: "node-env-validated-at-boot",
    skill: SKILL,
    label: "bad",
    fileName: ROUTE,
    why: "process.env is read inside a request handler",
    code: 'app.get("/report", (req, res) => {\n  res.json({ url: process.env.REPORT_URL });\n});\n',
  },
  {
    rule: "node-env-validated-at-boot",
    skill: SKILL,
    label: "good",
    fileName: ROUTE,
    why: "the handler uses config validated once at boot",
    code: 'app.get("/report", (req, res) => {\n  res.json({ url: config.reportUrl });\n});\n',
  },
  {
    rule: "node-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the generator/test stage delegates the test suite without an owner",
    code: "### 4 - Ship the generators and the test suite\n\n- tests must cover the runner and registries\n",
  },
  {
    rule: "node-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names testing, container and observability owners",
    code: "### 4 - Ship the generators and the test suite\n\nTesting follows rule-devops-testing; images follow rule-devops-docker; observability follows rule-devops-observability.\n",
  },
  {
    rule: "outbound-timeout",
    skill: SKILL,
    label: "bad",
    fileName: JOBS,
    why: "the outbound fetch has no timeout or abort signal",
    code: 'const response = await fetch("https://api.example/data");\n',
  },
  {
    rule: "outbound-timeout",
    skill: SKILL,
    label: "good",
    fileName: JOBS,
    why: "the outbound fetch uses an abort timeout signal",
    code: 'const response = await fetch("https://api.example/data", { signal: AbortSignal.timeout(2000) });\n',
  },
  {
    rule: "bounded-concurrency",
    skill: SKILL,
    label: "bad",
    fileName: JOBS,
    why: "Promise.all fans out over every key with no concurrency limit",
    code: "const results = await Promise.all(ids.map((id) => fetchOne(id)));\n",
  },
  {
    rule: "bounded-concurrency",
    skill: SKILL,
    label: "good",
    fileName: JOBS,
    why: "the fan-out runs through a bounded concurrency limiter",
    code: "const results = await runWithLimit(ids, 10, (id) => fetchOne(id));\n",
  },
  {
    rule: "no-sync-blocking",
    skill: SKILL,
    label: "bad",
    fileName: ROUTE,
    why: "the handler calls readFileSync and blocks the event loop",
    code: 'app.get("/report", (req, res) => res.send(readFileSync("./report.json", "utf8")));\n',
  },
  {
    rule: "no-sync-blocking",
    skill: SKILL,
    label: "good",
    fileName: ROUTE,
    why: "the handler uses the async fs API",
    code: 'app.get("/report", async (req, res) => res.send(await readFile("./report.json", "utf8")));\n',
  },
  {
    rule: "graceful-shutdown",
    skill: SKILL,
    label: "bad",
    fileName: WORKER,
    why: "SIGTERM exits before the server closes",
    code: 'const server = app.listen(3000);\nprocess.on("SIGTERM", () => process.exit(0));\n',
  },
  {
    rule: "graceful-shutdown",
    skill: SKILL,
    label: "good",
    fileName: WORKER,
    why: "SIGTERM closes the server and database before exit",
    code: 'const server = app.listen(3000);\nprocess.on("SIGTERM", () => { server.close(() => db.end(() => process.exit(0))); });\n',
  },
];
