/** Labeled pairs for the six rule-backend-workers guardrails. */

const SKILL = "rule-backend-workers";
const ROUTE = "src/routes/hash.ts";
const POOL = "src/worker/pool.ts";
const TRANSFER = "src/worker/transfer.ts";
const BODY = "skills/rule-backend-workers/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_WORKERS_CORPUS = [
  {
    rule: "node-workers-no-cpu-in-handler",
    skill: SKILL,
    label: "bad",
    fileName: ROUTE,
    why: "the request handler runs pbkdf2Sync on the main thread",
    code: 'app.post("/hash", (req, res) => {\n  const hash = crypto.pbkdf2Sync(req.body.password, salt, 100000, 64, "sha512");\n  res.json({ hash });\n});\n',
  },
  {
    rule: "node-workers-no-cpu-in-handler",
    skill: SKILL,
    label: "good",
    fileName: ROUTE,
    why: "the request handler offloads hashing to the worker pool",
    code: 'app.post("/hash", async (req, res) => {\n  const hash = await workerPool.run({ password: req.body.password });\n  res.json({ hash });\n});\n',
  },
  {
    rule: "node-workers-pool-sized",
    skill: SKILL,
    label: "bad",
    fileName: POOL,
    why: "the Piscina pool has no maxThreads size limit",
    code: 'const pool = new Piscina({ filename: "./worker.js" });\n',
  },
  {
    rule: "node-workers-pool-sized",
    skill: SKILL,
    label: "good",
    fileName: POOL,
    why: "the Piscina pool sets maxThreads",
    code: 'const pool = new Piscina({ filename: "./worker.js", maxThreads: 4 });\n',
  },
  {
    rule: "node-workers-transfer-detached",
    skill: SKILL,
    label: "bad",
    fileName: TRANSFER,
    why: "bytes is read after its buffer was transferred",
    code: "const bytes = new TextEncoder().encode(text);\nworker.postMessage(bytes, [bytes.buffer]);\nconsole.log(bytes.length);\n",
  },
  {
    rule: "node-workers-transfer-detached",
    skill: SKILL,
    label: "good",
    fileName: TRANSFER,
    why: "the buffer is not read after transfer",
    code: 'const bytes = new TextEncoder().encode(text);\nworker.postMessage(bytes, [bytes.buffer]);\nconsole.log("sent");\n',
  },
  {
    rule: "node-workers-piscina-for-pooling",
    skill: SKILL,
    label: "bad",
    fileName: POOL,
    why: "a hand-rolled worker array replaces piscina",
    code: 'const workers = [];\nfunction runTask(data) {\n  const worker = new Worker("./worker.js");\n  workers.push(worker);\n  return worker;\n}\n',
  },
  {
    rule: "node-workers-piscina-for-pooling",
    skill: SKILL,
    label: "good",
    fileName: POOL,
    why: "the pool uses piscina",
    code: 'import { Piscina } from "piscina";\nconst pool = new Piscina({ filename: "./worker.js", maxThreads: 4 });\n',
  },
  {
    rule: "node-workers-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the Main Thread section delegates observability without an owner",
    code: "### Main Thread\n\n- monitorEventLoopDelay for production observability\n",
  },
  {
    rule: "node-workers-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names observability and browser worker owners",
    code: "### Main Thread\n\nObservability is owned by rule-devops-observability; browser workers by rule-frontend-workers.\n",
  },
  {
    rule: "worker-pool-per-request",
    skill: SKILL,
    label: "bad",
    fileName: ROUTE,
    why: "the route constructs a new Worker for every request",
    code: 'app.post("/render", (req, res) => {\n  const worker = new Worker("./worker.js");\n  worker.postMessage(req.body);\n});\n',
  },
  {
    rule: "worker-pool-per-request",
    skill: SKILL,
    label: "good",
    fileName: ROUTE,
    why: "the route reuses a shared worker pool",
    code: 'app.post("/render", async (req, res) => {\n  res.json(await pool.run(req.body));\n});\n',
  },
];
