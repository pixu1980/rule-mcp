/** Red suite for express-no-sync-fs-in-handler: no synchronous fs in request paths. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-no-sync-fs-in-handler");
assert.ok(rule, "rule not found: express-no-sync-fs-in-handler");
const check = (code, fileName = "src/handlers/file.ts") => rule.check(code, { fileName });
test("express-no-sync-fs-in-handler rejects readFileSync and friends", () => {
  for (const code of [
    'app.get("/report", (req, res) => {\n  const data = readFileSync("./report.json", "utf8");\n  res.send(data);\n});\n',
    'app.post("/upload", (req, res) => { writeFileSync("/tmp/out", req.body); res.end(); });\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /sync|fs|blocking|handler/i);
  }
});
test("express-no-sync-fs-in-handler accepts async fs and skips docs", () => {
  assert.equal(check('app.get("/report", asyncHandler(async (req, res) => res.send(await readFile("./report.json", "utf8"))));\n').pass, true);
  assert.match(check('readFileSync("x");\n', "README.md").note, /skip/i);
});
