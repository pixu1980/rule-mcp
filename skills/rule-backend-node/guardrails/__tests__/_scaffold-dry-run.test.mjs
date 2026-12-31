/** Dry run: generate the Node scaffold in a temp dir, run scripts and Express rules. */
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkCode, setSkillGuardrails } from "@mcp/core/guardrails/index.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

setSkillGuardrails(await loadLayerGuardrails());

const ASSETS = "skills/rule-backend-node/assets/templates/scripts";
const BOOTSTRAP = `import express from "express";
import type { Request, Response } from "express";

const app = express();
const asyncHandler =
  (fn: (req: Request, res: Response, next: express.NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: express.NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

app.get("/health", asyncHandler(async (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", service: "backend", timestamp: new Date().toISOString() });
}));
app.use((err: Error, req: Request, res: Response, next: express.NextFunction) => {
  void req;
  void next;
  if (err) res.status(500).json({ error: "internal" });
});
const server = app.listen(3000);
process.on("SIGTERM", () => server.close(() => process.exit(0)));
`;

test("scaffold dry run generates the app in a temp dir and scripts emit modules", () => {
  const work = mkdtempSync(join(tmpdir(), "rule-backend-node-"));
  try {
    mkdirSync(join(work, "scripts"), { recursive: true });
    for (const script of ["create-tool.ts", "create-agent.ts"]) {
      copyFileSync(join(ASSETS, script), join(work, "scripts", script));
    }
    execFileSync(process.execPath, [join(work, "scripts", "create-tool.ts"), "sample tool"], { cwd: work });
    execFileSync(process.execPath, [join(work, "scripts", "create-agent.ts"), "sample agent"], { cwd: work });
    assert.ok(existsSync(join(work, "src", "tools", "sample-tool.tool.ts")));
    assert.ok(existsSync(join(work, "src", "agents", "sample-agent.agent.ts")));

    mkdirSync(join(work, "src"), { recursive: true });
    writeFileSync(join(work, "src", "index.ts"), BOOTSTRAP, "utf8");

    const generated = [join(work, "src", "index.ts"), join(work, "src", "tools", "sample-tool.tool.ts"), join(work, "src", "agents", "sample-agent.agent.ts")];
    const fileList = generated.map((file) => file.replaceAll("\\", "/"));
    for (const file of generated) {
      const report = checkCode("rule-backend-express", readFileSync(file, "utf8"), { fileName: file, fileList });
      const expressFailures = report.failed.filter((failure) => failure.id.startsWith("express-"));
      assert.deepEqual(expressFailures, [], `${file}: ${expressFailures.map((failure) => failure.id).join(", ")}`);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
