/** Red suite for graceful-shutdown (backlog): SIGTERM closes resources before exit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "graceful-shutdown");
assert.ok(rule, "rule not found: graceful-shutdown");
const check = (code, fileName = "src/worker.ts") => rule.check(code, { fileName });
test("graceful-shutdown rejects exit-before-close or missing SIGTERM", () => {
  for (const code of ['const server = app.listen(3000);\nprocess.on("SIGTERM", () => process.exit(0));\n', "const server = app.listen(3000);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /SIGTERM|shutdown|graceful|close|exit/i);
  }
});
test("graceful-shutdown accepts close-before-exit and skips docs", () => {
  assert.equal(check('const server = app.listen(3000);\nprocess.on("SIGTERM", () => { server.close(() => db.end(() => process.exit(0))); });\n').pass, true);
  assert.match(check("const server = app.listen(3000);\n", "README.md").note, /skip/i);
});
