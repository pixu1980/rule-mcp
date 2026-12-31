/** Red suite for no-sync-blocking (backlog): no blocking sync APIs on the event loop. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "no-sync-blocking");
assert.ok(rule, "rule not found: no-sync-blocking");
const check = (code, fileName = "src/routes/report.ts") => rule.check(code, { fileName });
test("no-sync-blocking rejects readFileSync and pbkdf2Sync", () => {
  for (const code of ['app.get("/report", (req, res) => res.send(readFileSync("./report.json", "utf8")));\n', 'const hash = pbkdf2Sync(password, salt, 100000, 64, "sha512");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /sync|block|event loop|blocking/i);
  }
});
test("no-sync-blocking accepts async APIs and skips docs", () => {
  assert.equal(check('app.get("/report", async (req, res) => res.send(await readFile("./report.json", "utf8")));\n').pass, true);
  assert.match(check('readFileSync("x");\n', "README.md").note, /skip/i);
});
