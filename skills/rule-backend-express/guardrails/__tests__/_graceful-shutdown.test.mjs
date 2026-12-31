/** Red suite for express-graceful-shutdown: SIGTERM closes before exit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-express")?.guardrails ?? []).find((entry) => entry.id === "express-graceful-shutdown");
assert.ok(rule, "rule not found: express-graceful-shutdown");
const check = (code, fileName = "src/server.ts") => rule.check(code, { fileName });
test("express-graceful-shutdown rejects missing or early-exit SIGTERM handling", () => {
  for (const code of ["const server = app.listen(3000);\n", 'const server = app.listen(3000);\nprocess.on("SIGTERM", () => process.exit(0));\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /SIGTERM|shutdown|close|exit/i);
  }
});
test("express-graceful-shutdown accepts close-before-exit and skips docs", () => {
  assert.equal(check('const server = app.listen(3000);\nprocess.on("SIGTERM", () => { server.close(() => process.exit(0)); });\n').pass, true);
  assert.match(check("const server = app.listen(3000);\n", "README.md").note, /skip/i);
});
